# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II Curriculum Shard 15 (`shard_15_iw07_iw13.py`)
==========================================================================

Target Pack: `ielts_writing_course`
Units Covered (`IW07` .. `IW13`):
  - IW07: Task 2 主体段四步因果推导链（Claim → 机制拆解 → 去私人化实证 → 扣题回环）
  - IW08: Task 2 观点立场与价值判断类（Agree/Disagree + Positive or Negative Development）
  - IW09: Task 2 双边讨论类（Discuss Both Views & Own Opinion）：客观归因与第三问显性落锤
  - IW10: Task 2 利弊权衡类（Advantages Outweigh Disadvantages）：复数覆盖与显式称重机制
  - IW11: Task 2 报告与混合双问类（纯客观 Causes & Solutions vs 半主观 Two-Part Questions）
  - IW12: Task 2 十大高频母题底层逻辑核与高分学术词伙迁移网（告别空洞套话模板）
  - IW13: 雅思写作 60 分钟配速战略与交卷前 180 秒五大语法硬伤排雷闭环
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

SHARD_DIR = Path(__file__).resolve().parent
MASTERY_ROOT = SHARD_DIR.parent
if str(MASTERY_ROOT) not in sys.path:
    sys.path.insert(0, str(MASTERY_ROOT))

from _shard_helpers import (  # noqa: E402
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_spot_and_fix_choice,
    make_surgery_point,
    make_variant,
)

SHARD_ID = "shard_15_iw07_iw13"
TARGET_PACK_KEY = "ielts_writing_course"

SRC = default_v10_source("English Pilot V10 IELTS Task 2 Mastery Curriculum")

DEEP_PRACTICE_BRIDGE: Dict[str, Any] = {
    "labelZh": "前往雅思大作文实战工坊进行 40 分钟成文精批",
    "descriptionZh": "衔接完整 Task 2 母题题库与四维评分在线精批闭环。",
    "targetHash": "#/benchmark/ielts/writing",
    "estimatedMinutes": 25,
}


def make_causal_chain(
    theme: str,
    zh_chain: Sequence[str],
    sentence_template: str,
    expected_slots: Sequence[str],
    distractor_words: Sequence[str],
) -> Dict[str, Any]:
    """
    Deterministic builder for Task 2 `causal_chain_builder` drills.
    Verifies `[0]..[k-1]` placeholders and derives `fullModelSentence` verbatim.
    """
    slots = [str(s).strip() for s in expected_slots]
    distractors = [str(d).strip() for d in distractor_words]
    if not slots:
        raise ValueError(f"{theme}: expected_slots must be non-empty")
    rendered = sentence_template
    for idx, word in enumerate(slots):
        token = f"[{idx}]"
        if token not in rendered:
            raise ValueError(f"{theme}: missing placeholder {token} in {sentence_template!r}")
        rendered = rendered.replace(token, word, 1)
    if "[" in rendered or "]" in rendered:
        raise ValueError(f"{theme}: leftover bracket placeholder in {rendered!r}")
    return {
        "kind": "causal_chain_builder",
        "theme": theme,
        "zhChain": list(zh_chain),
        "sentenceTemplate": sentence_template,
        "wordBank": slots + distractors,
        "expectedSlots": slots,
        "fullModelSentence": rendered,
        "source": dict(SRC),
    }


def make_dictogloss(
    title: str,
    prompt_id: str,
    para_id: str,
    role: str,
    zh_summary: str,
    text: str,
    blank_specs: Sequence[Tuple[str, str, str]],
    *,
    read_seconds: int = 75,
) -> Dict[str, Any]:
    """
    Deterministic builder for concise `dictogloss` drills with verified `[start, end)` spans.
    """
    if not (8 <= len(blank_specs) <= 12):
        raise ValueError(f"{title}: dictogloss requires 8..12 blanks, got {len(blank_specs)}")
    blanks: List[Dict[str, Any]] = []
    cursor = 0
    for ans, b_kind, zh_gloss in blank_specs:
        pos = text.find(ans, cursor)
        if pos == -1:
            raise ValueError(f"{title}: blank answer {ans!r} not found after index {cursor} in {text!r}")
        end = pos + len(ans)
        if text[pos:end] != ans:
            raise ValueError(f"{title}: slice mismatch for {ans!r}")
        blanks.append(
            {
                "start": pos,
                "end": end,
                "answer": ans,
                "kind": b_kind,
                "zh": zh_gloss,
            }
        )
        cursor = end
    return {
        "kind": "dictogloss",
        "title": title,
        "promptId": prompt_id,
        "taskType": "task2",
        "readSeconds": read_seconds,
        "paragraph": {
            "paraId": para_id,
            "role": role,
            "zhSummary": zh_summary,
            "text": text,
            "blanks": blanks,
        },
        "source": dict(SRC),
    }


# =============================================================================
# IW07: Task 2 主体段四步因果推导链（Claim → 机制拆解 → 去私人化实证 → 扣题回环）
# =============================================================================

_IW07_BEFORE = (
    "Online university courses are very beneficial for busy working adults. Because online classes are "
    "convenient and flexible, many full-time workers like studying at home after work. For example, my "
    "friend Lisa is a hospital nurse who took evening management classes online, and an Oxford survey "
    "shows 89.6% of nurses love online courses. Therefore, online university learning helps working "
    "adults improve their careers."
)

_IW07_AFTER = (
    "Flexible online degree courses widen access to higher education for working adults facing strict "
    "shift schedules. Because recorded lectures and modular tests remove daily travel time, full-time "
    "workers can earn formal degrees without giving up their regular pay. Take hospital nurses enrolled "
    "in evening health-management modules: flexible online seminars let them build clinical leadership "
    "skills alongside busy ward shifts. Consequently, digital course delivery removes time and location "
    "barriers that once kept working adults from steady career growth."
)

IW07: Dict[str, Any] = {
    "unitId": "IW07",
    "atomId": "atom:ielts:writing_iw07",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 7,
    "code": "IW07",
    "titleZh": "Task 2 主体段四步因果推导链（Claim → 机制拆解 → 去私人化实证 → 扣题回环）",
    "subtitleZh": "戒掉同义口号原地打转与“我二舅”式虚构私例：用 A→B→C 机制齿轮与群体化实证稳拿 TR 7.0+",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.7"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么主体段写够了 110 词、语法也没大错，考官却批注“Ideas are repetitive and insufficiently developed（TR 5.5）”？",
        "scenarioContextZh": "5.5 分考生最致命的通病是“原地踏步喊口号 + 编造二舅故事与假百分比”：第一句说网课很方便，第二句说因为方便所以大家爱学，第三句搬出 My uncle Jack studied online and passed，逻辑链条零推进！",
        "contrastivePair": {
            "wrongSentence": "Remote working is good for parents because it is very convenient. For example, my uncle Jack works at home and feels happy every day.",
            "wrongNoteZh": "用 convenient 解释 good 属于车轱辘同义复读，再拿无法核验的私人亲戚故事充当学术论据，TR 直接锁死 5.5。",
            "rightSentence": "Remote working strengthens family stability by eliminating unproductive daily commuting hours, allowing working parents to reallocate saved time towards childcare without sacrificing career progression.",
            "rightNoteZh": "清晰咬合“远程办公（A）→ 免除无效通勤耗时（B 机制）→ 兼顾育儿投入与职业晋升（C 社会结果）”三级因果齿轮！",
        },
        "cognitiveInsightZh": "Band 7+ 主体段四步闭环 = ① 中心论点（Claim：直接点明核心效应）→ ② 机制拆解（Mechanism：拆出 A 如何触发 B 进而导致 C）→ ③ 去私人化群体实证（Generalisable Case：某类行业/市政场景的具体运作）→ ④ 扣题回环（Link-back：回扣题干核心争议词）。",
        "entryQuickCheck": make_quick_check(
            "iw07_s1_qc",
            "在雅思大作文主体段中，若中心句提出“政府补贴城市公共交通能改善公共健康”，紧接着的第二句（机制拆解句）应当怎么写？",
            "拆解票价下降如何促使通勤族弃车改乘地铁，进而减少尾气吸入并增加步行量",
            [
                (
                    "换几个高级形容词再次强调城市公共交通对全体市民身心健康具有不可替代的重大意义",
                    "用同义形容词重复首句结论属于典型 Band 5.5 车轱辘话，没有任何因果传导增量。",
                    "ielts:task2_causal_chain",
                ),
                (
                    "单列一句个人日常通勤感受，声称自己坐地铁时可以在车厢里听音乐放松心情所以觉得公交很好",
                    "跳过公共卫生传导机制直接抛个人主观乘车感受，缺乏社会普遍代表性且未解释健康改善原理。",
                    "ielts:task2_fake_anecdote",
                ),
                (
                    "引用虚构的世界卫生组织最新调查数据称高达百分之八十六点四的受访市民支持地铁降价",
                    "捏造精确到小数点的虚假权威调查既无法解释健康改善机理，又属于考官严打的背诵套路。",
                    "ielts:task2_fake_anecdote",
                ),
            ],
            "机制拆解句必须补齐从“补贴政策（A）”到“出行行为改变与污染/运动量变化（B）”再到“健康改善（C）”的中间传导齿轮。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw07_sl1_mechanism",
                "branchTag": "claim_mechanism",
                "badge": "论证机制 1",
                "headlineZh": "Step 1 & 2 破除车轱辘复读：用“运行机制齿轮（A → B → C）”替代形容词堆砌",
                "explanationZh": "写完中心句（Claim）后，严禁用 convenient / beneficial / important 自我循环解释。立刻追问“它在现实中靠什么物理、经济或心理机制运转？”，用 This is because [具体条件改变 A] enables/compels [主体行为变化 B], thereby [结构性结果 C]。",
                "formulaText": "[Topic Claim]. This is because [policy/factor A] lowers/eliminates [barrier B], enabling [group] to [outcome C].",
                "contrastivePair": {
                    "wrongSentence": "Public libraries are important because books are very useful and reading is beneficial to citizens.",
                    "wrongNoteZh": "important = useful = beneficial 三词原地画圈，完全没有解释公共图书馆免费开放背后的社会公平机制。",
                    "rightSentence": "Municipal libraries promote educational equity because free access to academic databases removes financial barriers for pupils from low-income households.",
                    "rightNoteZh": "从“免费开放学术数据库（A）”推导出“消除低收入家庭购书资金壁垒（B）”，自然落脚到“教育公平（C）”。",
                },
                "microCheck": make_quick_check(
                    "iw07_s2_qc1",
                    "中心句为 'Taxing sugary beverages helps curb childhood obesity.'，哪一句构成了真正推进逻辑的 Band 7.5 机制拆解？",
                    "Higher retail prices deter teenagers from buying sweet drinks on impulse, lowering their daily sugar intake.",
                    [
                        (
                            "Sugary drinks are extremely unhealthy for growing children, so imposing heavy taxes on soda companies is a wise policy.",
                            "只是把 unhealthy 与 wise policy 换词重复了一遍，没有解释税收如何改变青少年购买与摄入行为。",
                            "ielts:task2_causal_chain",
                        ),
                        (
                            "Many young teenagers enjoy drinking sweet fizzy beverages at parties, so high sugar intake remains common in cities.",
                            "仅平铺陈述青少年聚会爱喝甜饮料的背景现象，未能拆解税收涨价如何抑制冲动购买的传导链。",
                            "ielts:task2_causal_chain",
                        ),
                        (
                            "According to a famous nutrition study published recently, ninety-one percent of obese children drink sweet soda daily.",
                            "编造虚假权威研究百分比且只陈述喝汽水现状，未能拆解“征税涨价→抑制消费”的政策传导链。",
                            "ielts:task2_fake_anecdote",
                        ),
                    ],
                    "点出“零售价上升 → 抑制价格敏感青少年的冲动购买 → 降低日均糖分摄入”的价格弹性机制，彻底告别同义反复。",
                ),
            },
            {
                "sliceId": "iw07_sl2_evidence",
                "branchTag": "depersonalised_evidence",
                "badge": "论证机制 2",
                "headlineZh": "Step 3 去私人化群体实证：彻底戒断“我二舅”与伪造精确小数调查",
                "explanationZh": "雅思官方明确警示：编造“哈佛调查 87.3%”或私人家庭琐事既俗套又缺乏普遍代表性。高分实证应聚焦“一类典型人群、行业或城市政策场景”（如医院轮班护士、远郊物流司机、北欧社区回收体系），展示机制如何在真实社会切片中落地。",
                "formulaText": "Take [specific occupational/civic group] as an illustration: [concrete scenario] allows/forces them to [observable result].",
                "contrastivePair": {
                    "wrongSentence": "For example, my cousin Lucy used a translation app in Paris and a BBC poll shows 92.4% of tourists never learn French.",
                    "wrongNoteZh": "私人旅游轶事 + 一眼假的小数点民调，属于考官每天批改上百遍的低分陈词滥调。",
                    "rightSentence": "For instance, international trade negotiators still rely on nuanced command of foreign idioms to build rapport and prevent costly contractual misunderstandings.",
                    "rightNoteZh": "选取“国际贸易谈判代表”这一典型职业群体，精准例证为什么机器翻译无法取代深度外语习得。",
                },
                "microCheck": make_quick_check(
                    "iw07_s2_qc2",
                    "若要为“在市中心划定无车步行街反而能振兴本地实体商业”提供去私人化实证，哪句最符合学术议论文语域？",
                    "In pedestrianised shopping districts, safer pavements encourage families to linger at cafes and browse local shops.",
                    [
                        (
                            "For example, I personally walked down a car-free street during my holiday last month and bought coffee at a quiet bakery.",
                            "以第一人称偶发逛街买咖啡的个人经历充当论据，无法证明无车街区对整体实体商业营收的普遍拉动机制。",
                            "ielts:task2_fake_anecdote",
                        ),
                        (
                            "A recent global economic survey proves that 84.7% of pedestrian streets double their retail revenue within six months.",
                            "虚构精确小数全球经济调查，考官一眼识别背诵套话，且未展示行人停留消费的具体场景。",
                            "ielts:task2_fake_anecdote",
                        ),
                        (
                            "Walking outdoors is much healthier than driving private cars, so everyone enjoys shopping in clean streets on weekends.",
                            "跑偏去谈走路锻炼身体比开车健康，未能扣住“步行环境如何拉动实体店铺营业额”的核心论点。",
                            "ielts:task2_causal_chain",
                        ),
                    ],
                    "以“步行商业街区（pedestrianised shopping districts）”的普遍消费行为机制为例，既具体可感又具备社会代表性。",
                ),
            },
            {
                "sliceId": "iw07_sl3_linkback",
                "branchTag": "mini_linkback",
                "badge": "论证机制 3",
                "headlineZh": "Step 4 段尾扣题回环（Link-back）：不抄题干原词，精准锚定核心设问词",
                "explanationZh": "很多考生写到例子结束就戛然而止，考官读完不知此例与题目何干。段尾需用 1 句凝练的抽象总结（Consequently / Seen in this light / Thus），把前文的机制结果回扣到题干的判分靶心上。",
                "formulaText": "Consequently, [synthesised mechanism] directly explains why [paraphrased core target of the prompt].",
                "contrastivePair": {
                    "wrongSentence": "Therefore, as I said before, museums should be free for all people in the world.",
                    "wrongNoteZh": "机械照抄首句口号，as I said before 暴露口语赘余，未能提炼全段推演出的深层结论。",
                    "rightSentence": "Consequently, waiving admission fees transforms museums from elite cultural venues into inclusive civic classrooms.",
                    "rightNoteZh": "用 transforms... from elite venues into inclusive civic classrooms 完成高维升华，严丝合缝锁死“免费开放的社会价值”。",
                },
                "microCheck": make_quick_check(
                    "iw07_s2_qc3",
                    "前文已论证“强制规定企业披露性别薪酬差距会触发公众监督与招聘改革”，哪句段尾回环最有力地扣住题干“立法缩小职场不平等”？",
                    "Seen in this light, mandatory pay-gap transparency acts as a structural catalyst for fairer remuneration.",
                    [
                        (
                            "Therefore, male and female staff are both hardworking employees who deserve to feel happy in modern offices.",
                            "流于温情口号（deserve to feel happy），完全没有收束前文“薪酬披露触发监督改革”的制度机制。",
                            "ielts:task2_linkback",
                        ),
                        (
                            "In conclusion, every private company should pay identical salaries to all staff regardless of their job duties or seniority.",
                            "段尾误用全文总结词 In conclusion，且滑向“不论岗位资历一律同酬”的失真主张，偏离了薪酬透明化监督机制。",
                            "ielts:task2_linkback",
                        ),
                        (
                            "To sum up, workplace gender inequality remains a very serious social problem across many countries around the globe.",
                            "停留在“性别不平等很严重”的背景复述，未能回扣“强制薪酬透明化立法是否有效”的设问核心。",
                            "ielts:task2_linkback",
                        ),
                    ],
                    "用 mandatory pay-gap transparency 名词化收束前文机制，并回扣 fairer remuneration 核心靶点。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw07_bac_causal",
            "title": "成人在线高等教育主体段：从“车轱辘口号+护理朋友私例”到四步因果闭环",
            "promptContextZh": "真题靶向：Some people think online university courses can expand educational opportunities for working adults. To what extent do you agree?（拆解正面论证主体段）",
            "beforeLabel": "Band 5.5 循环口号 + 私人个案原稿",
            "draftBefore": _IW07_BEFORE,
            "afterLabel": "Band 7.5 四步机制推导 + 群体实证升格稿",
            "draftAfter": _IW07_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw07_sp1",
                    _IW07_BEFORE,
                    _IW07_AFTER,
                    "Online university courses are very beneficial for busy working adults.",
                    "Flexible online degree courses widen access to higher education for working adults facing strict shift schedules.",
                    "TR 论点精度升格",
                    "very beneficial 过于空泛笼统，未界定网课究竟解决了在职成年人的哪类现实痛点。",
                    "将论点具象化为 widen access to higher education，直接点明打破“固定轮班时间限制（strict shift schedules）”的核心诉求。",
                ),
                make_surgery_point(
                    "iw07_sp2",
                    _IW07_BEFORE,
                    _IW07_AFTER,
                    "Because online classes are convenient and flexible, many full-time workers like studying at home after work.",
                    "Because recorded lectures and modular tests remove daily travel time, full-time workers can earn formal degrees without giving up their regular pay.",
                    "TR 机制齿轮补全",
                    "用 convenient and flexible 同义重复首句 beneficial，并以口语词 like studying at home 停留于表象而未拆解时间与收入机制。",
                    "拆解“录播课与模块化考核免除每日通勤耗时 → 全职员工无需放弃固定薪资即可修读正式学位”的经济与时间传导链。",
                ),
                make_surgery_point(
                    "iw07_sp3",
                    _IW07_BEFORE,
                    _IW07_AFTER,
                    "For example, my friend Lisa is a hospital nurse who took evening management classes online, and an Oxford survey shows 89.6% of nurses love online courses.",
                    "Take hospital nurses enrolled in evening health-management modules: flexible online seminars let them build clinical leadership skills alongside busy ward shifts.",
                    "TR 同群体去私人化升格",
                    "虽然选对了“医院护士进修晚间管理课”切口，但写成私人朋友 Lisa 个案加编造的“牛津调查 89.6%”，拉低学术普遍性与可信度。",
                    "保留同一医院护理群体与晚间管理课程场景，褪去私人姓名与假数据，泛化为“轮班护士借弹性线上研讨课提升临床管理能力”的普遍行业实证。",
                ),
                make_surgery_point(
                    "iw07_sp4",
                    _IW07_BEFORE,
                    _IW07_AFTER,
                    "Therefore, online university learning helps working adults improve their careers.",
                    "Consequently, digital course delivery removes time and location barriers that once kept working adults from steady career growth.",
                    "CC + TR 段尾回环",
                    "结尾仅泛泛重复 helps working adults improve their careers，未提炼前文推演出的深层结构性机制。",
                    "提炼 removes time and location barriers，精准回扣题干“为在职成年人拓宽高等教育与职业发展机会”的核心命题。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "widen access to higher education",
                    "zh": "拓宽接受高等教育的机会与渠道",
                    "exampleEn": "State-funded evening colleges widen access to higher education for shift workers across industrial regions.",
                    "exampleZh": "公办夜校为工业地区的轮班工人拓宽了接受高等教育的渠道。",
                },
                {
                    "phrase": "without giving up their regular pay",
                    "zh": "无需放弃其固定薪资收入",
                    "exampleEn": "Part-time vocational diplomas allow parents to retrain without giving up their regular pay.",
                    "exampleZh": "非全日制职业文凭让父母能够在无需放弃固定薪资收入的前提下接受再培训。",
                },
                {
                    "phrase": "removes time and location barriers",
                    "zh": "消除时间与地域双重壁垒",
                    "exampleEn": "Cloud-based academic archiving removes time and location barriers for researchers in remote provinces.",
                    "exampleZh": "云端学术文献库为偏远省份的研究人员消除了时间与地域双重壁垒。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw07_s3_d1",
                "tierLabel": "locate",
                "branchTag": "claim_mechanism",
                "errorTags": ["ielts:task2_causal_chain"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "识别伪因果“车轱辘话”病灶",
                    "questions": [
                        make_mcq_question(
                            "iw07_s3_d1_q1",
                            "下列哪组句子真正完成了『论点 → 机制传导』的逻辑推进，而非 Band 5.5 同义词原地打转？",
                            "Urban green belts curb summer heatwaves because dense tree canopies absorb solar radiation and cool streets.",
                            [
                                (
                                    "Urban green belts are vital for modern cities because parks and trees play an indispensable role in urban environments.",
                                    "用 play an indispensable role 同义复读 are vital，没有提供任何生态降温或环境运行机制。",
                                    "ielts:task2_causal_chain",
                                ),
                                (
                                    "Urban green belts are beneficial to citizens since green spaces bring many good advantages to local residents every summer.",
                                    "beneficial 与 bring many good advantages 原地画圈，且 good advantages 属于语义赘余搭配。",
                                    "ielts:task2_causal_chain",
                                ),
                                (
                                    "Urban green belts should be expanded rapidly because many city residents enjoy relaxing in pleasant outdoor parks at weekends.",
                                    "仅陈述市民周末喜欢逛公园的表层偏好，完全没有拆解城市绿带缓解夏季热岛效应的生态降温机理。",
                                    "ielts:task2_causal_chain",
                                ),
                            ],
                            "点明“树冠吸收太阳辐射并为街道降温”的物理降温传导链，其余三项分别为同义循环与私人琐事。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw07_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "depersonalised_evidence",
                "errorTags": ["ielts:task2_fake_anecdote"],
                "drill": make_spot_and_fix_choice(
                    "去私人化实证手术（训练 1）",
                    "例如，缺乏受保护非机动车道的郊区通勤族往往被迫继续驾驶私家车上下班。",
                    [
                        "To illustrate,",
                        "I personally tried cycling along a busy city road once and",
                        "felt terrified of heavy lorries,",
                        "forcing suburban commuters without protected cycle lanes",
                        "to remain dependent on private cars.",
                    ],
                    1,
                    "suburban office workers facing fast arterial roads often",
                    [
                        (
                            "a recent transport poll claims 93.8% of daily cyclists",
                            "编造精确到小数点的虚假交通民调，违背学术实证规范且缺乏路况机制解释力。",
                            "ielts:task2_fake_anecdote",
                        ),
                        (
                            "personally I feel riding a bicycle in heavy city traffic and",
                            "仍停留在第一人称主观感受视角，且后接 felt 造成谓语语法结构断裂。",
                            "ielts:task2_fake_anecdote",
                        ),
                        (
                            "suburban office workers faced fast arterial roads often",
                            "faced 过去分词与后文 felt 并列失衡，应使用现在分词短语 facing... 作后置定语。",
                            "core:non_finite",
                        ),
                    ],
                    "To illustrate, suburban office workers facing fast arterial roads often feel terrified of heavy lorries, forcing commuters without protected cycle lanes to remain dependent on private cars.",
                    "剔除第一人称单次骑行受惊的私人经历，升级为“面临快速主干道的郊区上班族”普遍通勤群体切面。",
                    grammar_hint="定位句中拉低学术普遍性的第一人称偶发经历片段，将其替换为具有代表性的通勤群体名词短语。",
                    error_tag="ielts:task2_fake_anecdote",
                ),
            },
            {
                "drillId": "iw07_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "mini_linkback",
                "errorTags": ["ielts:task2_linkback"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "段尾扣题回环精准度辨析",
                    "questions": [
                        make_mcq_question(
                            "iw07_s3_d3_q1",
                            "题目探讨『博物馆是否应当向公众免费开放』。某主体段已论证“免门票能吸引工薪阶层父母周末带孩子参观科学展厅，激发青少年早期好奇心”。哪句段尾回环最契合 Band 7.5？",
                            "Thus, abolishing entry fees turns public museums into engines of upward social mobility rather than elite privileges.",
                            [
                                (
                                    "Therefore, museums display many ancient paintings and dinosaur skeletons that are very interesting for young boys and girls.",
                                    "停留在展品很有趣的浅表描述，彻底丢失了“消除门票门槛促进教育公平”的核心论点升华。",
                                    "ielts:task2_linkback",
                                ),
                                (
                                    "In conclusion, national governments should spend more money renovating historic museum buildings across major tourist cities.",
                                    "段尾误用全文总结词，且突然偏离“现有博物馆是否免费开放”的原题，滑向“拨款翻修建筑”的越界建议。",
                                    "ielts:task2_linkback",
                                ),
                                (
                                    "So we can clearly see from the above example that free tickets are really nice and everybody likes saving money at weekends.",
                                    "口语化赘余（we can clearly see / really nice）拉低语域，且“人人爱省钱”未能回扣文化普惠价值。",
                                    "ielts:task2_cliche_template",
                                ),
                            ],
                            "用 abolishing entry fees 收束前文动作，以 engines of upward social mobility 升华“消除阶层门槛”的论点价值。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw07_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "claim_mechanism",
                "errorTags": ["core:sentence_fragment", "ielts:task2_causal_chain"],
                "drill": make_spot_and_fix_choice(
                    "消除 Because 悬垂残句与口语化断链（训练 2）",
                    "将体育课保留在中学必修课表内有助于提升课堂专注力，因为有氧运动能促进脑部供氧并释放学业压力。",
                    [
                        "Retaining physical education within secondary curricula",
                        "sharpens classroom concentration.",
                        "Because regular aerobic exercise boosts cerebral blood flow",
                        "and relieves accumulated academic stress.",
                    ],
                    2,
                    "This is because regular aerobic exercise boosts cerebral blood flow",
                    [
                        (
                            "Due to regular aerobic exercise boosts cerebral blood flow daily",
                            "due to 是介词短语，后面不能直接跟带限定谓语动词 boosts 的完整从句。",
                            "core:verb_valency",
                        ),
                        (
                            "Because of regular aerobic exercise is super good for teenagers' brains",
                            "because of 后同样禁接完整主谓分句，且 super good 属于低幼口语用词。",
                            "core:verb_valency",
                        ),
                        (
                            "Therefore, secondary schools offer sports lessons on outdoor playgrounds",
                            "误把本该解释生理原因的机制句改成了结果句，且与后文 and relieves 单数并列谓语主谓失配。",
                            "ielts:task2_causal_chain",
                        ),
                    ],
                    "Retaining physical education within secondary curricula sharpens classroom concentration. This is because regular aerobic exercise boosts cerebral blood flow and relieves accumulated academic stress.",
                    "英文严禁把单独的 Because 从句独立加句号成句（Fragment 硬伤）；独立成句引出机制时应使用 This is because...。",
                    grammar_hint="句号后单独由从属连词引导的分句没有主句支撑，属于典型从句残片（Fragment）语法硬伤。",
                    error_tag="core:sentence_fragment",
                ),
            },
            {
                "drillId": "iw07_s3_d5",
                "tierLabel": "transform",
                "branchTag": "claim_mechanism",
                "errorTags": ["ielts:task2_causal_chain"],
                "drill": make_causal_chain(
                    "企业缩短每周工时提升综合生产率因果链",
                    [
                        "适度压缩冗余的坐班时长能显著减轻员工慢性职业倦怠",
                        "充沛的精力反过来促使团队精简低效会议并在核心任务时段保持高度专注",
                        "从而在不削减整体产出的前提下降低人员流失成本",
                    ],
                    "Trimming excessive office hours helps [0] chronic employee burnout, prompting teams to [1] unproductive meetings and lowering staff turnover without sacrificing output.",
                    ["alleviate", "streamline"],
                    ["exacerbate", "prolong", "boast"],
                ),
            },
            {
                "drillId": "iw07_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "depersonalised_evidence",
                "errorTags": ["ielts:task2_fake_anecdote"],
                "drill": make_spot_and_fix_choice(
                    "剔除伪造精确小数民调（训练 3）",
                    "例如，实行弹性居家办公的软件研发企业普遍录得了更低的年度员工离职率与办公场地租金支出。",
                    [
                        "For instance,",
                        "a recent global survey claims 91.7% of company managers prefer home working,",
                        "as software firms adopting hybrid schedules consistently report",
                        "lower annual staff attrition and reduced office rental overheads.",
                    ],
                    1,
                    "across the technology sector, empirical workplace audits indicate that",
                    [
                        (
                            "from my own personal experience working in a local office last summer,",
                            "退回第一人称短期个人办公经历，且介词短语无法合法统领后方 as 引导的行业普遍观察。",
                            "ielts:task2_fake_anecdote",
                        ),
                        (
                            "it is universally undeniable without any exception across all industries that",
                            "滥用空洞绝对化套话（universally undeniable without any exception），违背实证审慎语域。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "across the technology sector, empirical workplace audits indicates clearly",
                            "复数主语 audits 与第三人称单数谓语 indicates 主谓不一致，且后接 as 从句结构断裂。",
                            "core:subject_verb_agreement",
                        ),
                    ],
                    "For instance, across the technology sector, empirical workplace audits indicate that software firms adopting hybrid schedules consistently report lower annual staff attrition and reduced office rental overheads.",
                    "用行业层面的经验观察框架（across the technology sector...）替代失真的伪造精确小数调查。",
                    grammar_hint="检查例证开头是否使用了考官深恶痛绝的伪造精确百分比调查，将其替换为稳健的行业观察引导语。",
                    error_tag="ielts:task2_fake_anecdote",
                ),
            },
            {
                "drillId": "iw07_s3_d7",
                "tierLabel": "transform",
                "branchTag": "mini_linkback",
                "errorTags": ["ielts:task2_linkback"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "因果推导段尾结果衔接副词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "____, subsidising rural broadband infrastructure narrows the regional income gap by connecting village artisans directly to nationwide e-commerce markets.",
                    "answers": [["Consequently", "Therefore", "Thus", "Hence"]],
                    "explanation": "段尾 Step 4 扣题回环句需使用正式结果衔接副词 Consequently / Therefore / Thus（首字母大写后接逗号）引出最终社会效应。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw07_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "claim_mechanism",
                "errorTags": ["ielts:task2_causal_chain", "core:sentence_fragment"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "title": "四步机制推导核心句主动汉译英",
                    "zhPrompt": "补贴公共交通之所以能缓解城市拥堵，是因为低廉的票价激励日常驾车族在早晚高峰改乘轨道交通。（严禁把 Because 从句单独断句成残片）",
                    "scene": "城市交通与公共财政母题",
                    "keySkeleton": "Subsidising public transport alleviates urban congestion because affordable fares incentivise daily motorists to switch to rail transit during rush hours.",
                    "hintKeywords": ["Subsidising", "alleviates", "affordable fares", "incentivise", "rail transit"],
                    "requiredPatterns": ["because", "transit"],
                    "acceptableAnswers": [
                        "Subsidising public transport alleviates urban congestion because affordable fares incentivise daily motorists to switch to rail transit during peak hours.",
                        "Subsidising public transit eases urban traffic congestion because lower fares encourage daily drivers to use rail transit during rush hours.",
                    ],
                    "naturalRef": "Subsidising public transport alleviates urban congestion because affordable fares incentivise daily motorists to switch to rail transit during peak hours.",
                    "formalRef": "Public transit subsidies mitigate metropolitan gridlock, inasmuch as reduced ticket tariffs incentivise private motorists to adopt rail commuting during peak periods.",
                    "pitfallTip": "注意动名词短语 Subsidising public transport 作主语时谓语动词须用第三人称单数 alleviates / eases，且 because 从句必须紧接主句构成完整复合句。",
                    "errorTag": "ielts:task2_causal_chain",
                },
            },
            {
                "drillId": "iw07_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "depersonalised_evidence",
                "errorTags": ["ielts:task2_causal_chain", "ielts:task2_fake_anecdote"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "Task 2 四步因果推导主体段实战（80–120 词）",
                    "taskType": "task2_body",
                    "prompt": "Write one complete Task 2 body paragraph of 80 to 120 words supporting the view that municipal governments should invest more public funds in neighbourhood parks and sports facilities. Follow the four-step chain (Topic Claim -> Mechanism -> Depersonalised Group Illustration -> Link-back) and avoid fabricated statistics or personal family stories.",
                    "mustUse": ["consequently", "alleviate"],
                    "minWords": 80,
                    "maxWords": 120,
                    "modelParagraph": "Allocating municipal budgets to neighbourhood parks and community sports centres substantially reduces long-term public healthcare spending. This is because accessible green spaces and affordable courts remove financial and distance barriers that deter sedentary office workers from exercising regularly. Take densely populated apartment districts as a practical illustration: illuminated evening jogging tracks and public badminton halls enable salaried employees and retired residents alike to maintain cardiovascular fitness and alleviate chronic psychological stress near home. Consequently, preventative investment in local sports facilities fosters healthier urban communities while easing the fiscal burden on state hospitals.",
                    "checklist": [
                        "首句直接亮明分论点（如降低公共医疗负担/提升居民身心健康），无空洞铺垫",
                        "第二句用 This is because / By + V-ing 拆出“消除场地与费用门槛 → 增加规律运动”的传导机制",
                        "第三句采用社区/职场群体化场景例证，零“我二舅”私人轶事、零编造百分比",
                        "末句用 Consequently / Thus 回扣市政投资公共绿地与体育设施的长远价值",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw07_1",
                "cardType": "rule",
                "ruleTitleZh": "Task 2 主体段四步因果推导链（告别同义词原地打转）",
                "coreFormula": "① Claim（分论点）→ ② Mechanism（This is because A 触发 B 产生 C）→ ③ Group Case（群体场景实证）→ ④ Link-back（回扣题干）",
                "pitfallSummaryZh": "写完中心句后严禁用 convenient / good / important 同义改写自我重复，也严禁把单独的 Because 从句加句号写成无主句残片（应写 This is because...）。",
                "remediationRoute": {
                    "unitId": "IW07",
                    "atomId": "atom:ielts:writing_iw07",
                    "stageIndex": 2,
                    "sliceId": "iw07_sl1_mechanism",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW07&stage=2",
                    "labelZh": "回看 IW07 四步因果齿轮与成人网课手术解剖卡",
                },
                "variants": [
                    make_variant(
                        "iw07_dep1_v1",
                        "中心句写完 'Free school meals improve academic performance in disadvantaged districts.' 后，哪句最能构成高质量的 Step 2 机制拆解？",
                        "This is because balanced midday nutrition stabilises blood glucose, helping pupils focus in afternoon classes.",
                        [
                            (
                                "This is because free school meals are nutritious and helpful, so pupils from low-income families enjoy eating lunch at school.",
                                "仅用 nutritious / helpful 肤浅复述好感，未能解释营养摄入通向学业表现提升的生理与认知传导机制。",
                                "ielts:task2_causal_chain",
                            ),
                            (
                                "Because balanced midday nutrition stabilises blood glucose levels and helps young pupils focus during lessons.",
                                "把无主句支撑的 Because 从句独立加句号成句，触犯英文句子残片（Sentence Fragment）语法红线。",
                                "core:sentence_fragment",
                            ),
                            (
                                "For example, I remember feeling hungry during afternoon lessons at primary school whenever I skipped breakfast at home.",
                                "跳过机制拆解直接切入第一人称童年挨饿回忆，既偏离免费午餐政策又缺乏普遍学术代表性。",
                                "ielts:task2_fake_anecdote",
                            ),
                        ],
                        "用 This is because 完整成句，精准架起“均衡营养 → 稳定血糖水平 → 维持下午课堂专注力”的科学因果桥梁。",
                        example_sentence="Balanced midday nutrition stabilises blood glucose levels, enabling pupils to sustain afternoon concentration.",
                        example_zh="均衡的午餐营养能稳定血糖水平，使学生得以维持下午的课堂专注力。",
                    ),
                    make_variant(
                        "iw07_dep1_v2",
                        "为什么考官会将 'Online shopping is popular because it is very convenient and easy to buy things at home.' 判为 TR 5.5 论证不足？",
                        "仅用 convenient 和 easy 同义重复表象，未拆解免除门店租金降价或全天候物流省时的深层机制",
                        [
                            (
                                "因为这句话没有引用世界银行或知名高校最新发布的网购消费者精确百分比统计数据来佐证核心观点",
                                "雅思写作严禁编造虚假名校统计百分比，缺假数据绝不是扣分原因。",
                                "ielts:task2_fake_anecdote",
                            ),
                            (
                                "因为这句话没有在句首堆砌 Firstly, Moreover, Furthermore 等高频过渡套话连接词来装饰句型",
                                "机械堆砌过渡连接词无法弥补论证机制空洞，反而会因衔接生硬在 CC 项受罚。",
                                "ielts:task2_cohesion_mechanical",
                            ),
                            (
                                "因为这句话没有详细讲述作者本人平时在家用手机软件下单购买日常用品的个人网购经历",
                                "第一人称日常网购琐事属于非学术低分例证，加入个人经历无法替代普遍商业机制分析。",
                                "ielts:task2_fake_anecdote",
                            ),
                        ],
                        "高分因果链必须向下深挖一层经济、行为或制度运行原理，拒绝在表层形容词之间画圈复读。",
                        example_sentence="Direct warehouse dispatch lowers retail overheads, allowing online platforms to offer competitive pricing.",
                        example_zh="仓库直发降低了零售运营成本，使线上平台得以提供更具竞争力的价格。",
                    ),
                    make_variant(
                        "iw07_dep1_v3",
                        "在四步主体段的末句（Step 4 Link-back）中，最核心的写作任务是什么？",
                        "浓缩前文机制与实证结论，精准回扣题干设问的核心争议靶点",
                        [
                            (
                                "原封不动把本段第一句中心句和试卷题干再抄写一遍，反复提醒考官自己没有跑题",
                                "逐词照抄首句或题干会被判定为词汇贫乏与机械重复（repetitive phrasing）。",
                                "ielts:task2_linkback",
                            ),
                            (
                                "在段尾突然抛出一个本段从未论证过的全新分论点，为下一主体段提前埋下悬念伏笔",
                                "段尾塞入未经展开的新论点会破坏单段单一中心（unity）原则，导致段落结构松散。",
                                "ielts:task2_linkback",
                            ),
                            (
                                "用感叹号热情呼吁全世界公民携手努力共创美好未来，强行升华文章的情感道德高度",
                                "学术议论文严禁喊口号式情绪化感叹呼吁，结尾回环必须保持冷静客观的分析语域。",
                                "ielts:task2_cliche_template",
                            ),
                        ],
                        "段尾回环句通过名词化浓缩前文因果链，向考官显性证明“本段所有推演均服务于解答题干核心问题”。",
                        example_sentence="Consequently, preventative investment in urban green infrastructure yields enduring public health dividends.",
                        example_zh="因此，对城市绿色基础设施的预防性投入能够产生持久的公共健康红利。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw07_2",
                "cardType": "rule",
                "ruleTitleZh": "去私人化实证铁律（行业/政策群体切片替代“我二舅”与假数据）",
                "coreFormula": "Take [典型职业/市政场景群体] as an illustration: [制度或技术条件] enables/compels them to [普遍可验证结果]",
                "pitfallSummaryZh": "两大考场实证黑名单：① 第一人称亲友轶事（My uncle Jack / my roommate）；② 捏造精确小数权威调查（A recent Harvard survey shows 88.6%...）。",
                "remediationRoute": {
                    "unitId": "IW07",
                    "atomId": "atom:ielts:writing_iw07",
                    "stageIndex": 2,
                    "sliceId": "iw07_sl2_evidence",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW07&stage=2",
                    "labelZh": "回看 IW07 去私人化群体实证构造切片",
                },
                "variants": [
                    make_variant(
                        "iw07_dep2_v1",
                        "论证“自动化仓储技术能降低物流劳动者的工伤风险”时，下列哪句例证最符合 Band 7.5 学术写作标准？",
                        "For instance, in modern logistics hubs, sorting robots handle heavy pallet lifting that once caused chronic back injuries.",
                        [
                            (
                                "For example, I once did a summer job packing parcels in a busy warehouse and felt severe back pain after lifting heavy boxes.",
                                "以第一人称暑期打工的个体偶发经历充当论据，无法证明自动化分拣对行业整体工伤率的系统性改善。",
                                "ielts:task2_fake_anecdote",
                            ),
                            (
                                "According to an official Oxford robotics survey published recently, 94.6% of automated warehouses eliminate all workplace injuries.",
                                "捏造精确到小数点的“牛津调查 94.6%”绝对化统计，考官极易识别为失真套路，反而削弱论证可信度。",
                                "ielts:task2_fake_anecdote",
                            ),
                            (
                                "Automated machines are very efficient and helpful tools, so using robots in modern warehouses is a positive choice for companies.",
                                "仅停留于空泛表态词（efficient / helpful / positive choice），缺少重物搬运与降低劳损的具体作业场景。",
                                "ielts:task2_causal_chain",
                            ),
                        ],
                        "锁定“现代物流分拣中心（modern logistics hubs）”中机器人替代人工搬运重托盘从而减少脊椎劳损的典型行业场景，精准且普遍。",
                        example_sentence="Autonomous sorting robots handle heavy pallet lifting that previously caused chronic spinal injuries among warehouse staff.",
                        example_zh="自动分拣机器人承担了以往导致仓储员工慢性脊椎损伤的重型托盘搬运工作。",
                    ),
                    make_variant(
                        "iw07_dep2_v2",
                        "如果想把个体化故事“某位山区茶农用高速宽带网上卖茶增收”升级为 Band 7.5 去私人化群体实证，最地道的改写是？",
                        "In rural farming communities, fast broadband lets smallholder growers sell local produce directly to urban buyers.",
                        [
                            (
                                "I once met a friendly tea farmer in a mountain village who sold green tea through his mobile phone to earn extra income.",
                                "依旧停留在第一人称偶遇单个农户的私人见闻视角，未能提炼出小农户直连城市买家的普遍经济机制。",
                                "ielts:task2_fake_anecdote",
                            ),
                            (
                                "A famous national newspaper reported recently that 89.4% of mountain farmers become wealthy through mobile shopping apps.",
                                "从私人个体见闻跳进了编造精确小数百分比假新闻的另一误区，缺乏真实供应链传导解释。",
                                "ielts:task2_fake_anecdote",
                            ),
                            (
                                "Broadband internet is fast in rural villages today, so local residents enjoy watching entertainment programmes online at night.",
                                "跑偏到“农村居民晚上看线上娱乐节目”，丢失了“直接对接城市消费者拓宽销路”的核心经济论证链。",
                                "ielts:task2_causal_chain",
                            ),
                        ],
                        "把个体茶农泛化为 smallholder growers（小农户群体），把卖茶提炼为直接对接城市买家（sell local produce directly to urban buyers）。",
                        example_sentence="High-speed broadband enables smallholder growers to market regional produce directly to urban consumers.",
                        example_zh="高速宽带使小农户能够将地方农产品直接销售给城市消费者。",
                    ),
                    make_variant(
                        "iw07_dep2_v3",
                        "下列哪个引入例证的学术句式最适合在 Task 2 主体段第三步引出行业或市政层面的普遍现象？",
                        "Take municipal bike-sharing schemes in congested capitals as a practical illustration:",
                        [
                            (
                                "From my own personal experience commuting to school on a rented bicycle last term:",
                                "以第一人称个人上学骑行经历开篇，语域偏私人叙事，难以支撑市政交通层面的普遍论证。",
                                "ielts:task2_fake_anecdote",
                            ),
                            (
                                "Scientific statistics from top universities indisputably prove that 96.8% of citizens:",
                                "强行虚构“顶尖大学 96.8% 无可争辩证明”的伪统计帽子，属于考官高度警惕的失真模板句。",
                                "ielts:task2_fake_anecdote",
                            ),
                            (
                                "As an old proverb goes, where there is a will there is a way, for example:",
                                "生硬套用与市政交通机制毫无关联的泛化俗语谚语，属于无效字数填充。",
                                "ielts:task2_cliche_template",
                            ),
                        ],
                        "Take [具体制度/公共项目] as a practical illustration: 既自然庄重，又能强制自己写出可观察的群体运行机制。",
                        example_sentence="Take municipal bike-sharing schemes as a practical illustration: short-trip cyclists ease pressure on crowded metro lines.",
                        example_zh="以市政共享单车项目为例：短途骑行者有效缓解了拥挤地铁线路的客流压力。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IW08: Task 2 观点立场与价值判断类（Agree/Disagree + Positive or Negative Development）
# =============================================================================

_IW08_BEFORE = (
    "Nowadays, many supermarkets replace human cashiers with self-checkout machines, and I partly agree "
    "this shift is positive and partly think it is negative equally. First, these machines are fast, "
    "however, they cut entry-level retail jobs and many elderly shoppers feel confused by touchscreen "
    "menus. Second, supermarkets install automated payment lanes mainly because young people enjoy "
    "trying trendy digital screens during peak hours."
)

_IW08_AFTER = (
    "As supermarkets replace human cashiers with self-service terminals, I contend that this shift is a "
    "largely positive development when staff help remains on hand. Granted, rapid automation can displace "
    "entry-level clerks and confuse older shoppers new to touchscreen menus; nevertheless, stores can "
    "ease these frictions by moving floor staff into helper roles. Crucially, automated payment lanes "
    "shorten peak-hour queues and lower store operating costs, helping grocers curb food price rises "
    "while freeing staff for stock and customer service."
)

IW08: Dict[str, Any] = {
    "unitId": "IW08",
    "atomId": "atom:ielts:writing_iw08",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 8,
    "code": "IW08",
    "titleZh": "Task 2 观点立场与价值判断类（Agree/Disagree + Positive or Negative Development）",
    "subtitleZh": "攻克价值判断跑题重灾区与 50/50 骑墙自相矛盾：用 70/30 让步反驳锁死全文一贯立场",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.8"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么遇到『Is this a positive or negative development?』写满两大段原因分析，TR 却直接跌破 5.5 分？",
        "scenarioContextZh": "两大审题屠宰场：① 在 Agree/Disagree 写“五五开各打五十大板（I agree 50% and disagree 50%）”，考官判定为 No clear position；② 在 Positive or Negative Development 把整段篇幅花在解释“为什么年轻人爱晚婚/为什么商场装自助收银机（成因分析）”，却忘了题目问的是“这一趋势对社会净效应究竟是利大于弊（正面）还是弊大于利（负面）”！",
        "contrastivePair": {
            "wrongSentence": "More young adults live alone today because city jobs are busy and smartphones entertain them at night.",
            "wrongNoteZh": "致命跑题！题目问 living alone 是 positive 还是 negative development，全句都在解释“为什么独居（why）”，零价值好坏评判！",
            "rightSentence": "The rise of solo living among young professionals is a predominantly positive development, as residential autonomy fosters financial self-reliance without precluding vibrant community engagement.",
            "rightNoteZh": "开宗明义给出 predominantly positive 价值定性，并用“培养财务独立且不妨碍社区参与”论证其净社会效益！",
        },
        "cognitiveInsightZh": "观点与价值判断双铁律：① 立场必须有清晰主次倾斜（100% 坚定 或 70/30 让步倾向，严禁 50/50 骑墙和稀泥！）；② 见到 Positive or Negative Development，全文每一段都必须落脚于『社会后果的建设性或破坏性评估（impact evaluation）』，绝不能写成『现象成因说明文（cause explanation）』！",
        "entryQuickCheck": make_quick_check(
            "iw08_s1_qc",
            "审题实战：题干描述『越来越多消费者习惯购买跨国快时尚服装，Is this a positive or negative development?』，主体段必须围绕什么展开？",
            "评估该趋势对生态污染与民生消费的净后果利弊，给出明确的正负面价值裁决",
            [
                (
                    "分两段详细剖析社交媒体网红直播带货与跨国海运降价究竟是如何诱导年轻人频繁购买快时尚衣服的",
                    "掉入成因溯源跑题陷阱：题干并未询问快时尚兴起的原因，只写原因会导致核心任务零回应。",
                    "ielts:task2_pos_neg_drift",
                ),
                (
                    "全程不表态好坏，只客观向各国环保部门提出三条限制服装商业广告与鼓励旧衣回收的具体政策建议",
                    "把价值判断文误写成了对策报告文，漏掉了对趋势本身正负面属性的明确裁决。",
                    "ielts:task2_hybrid_twopart",
                ),
                (
                    "采取绝对中立五五开态度，宣布快时尚既有百分之五十的经济好处也有百分之五十的污染坏处，无法定性",
                    "机械五五开拒绝站队属于无清晰立场（no clear position），TR 项直接跌入 5 分区。",
                    "ielts:task2_position",
                ),
            ],
            "Positive or Negative Development 属于规范性价值判断（normative evaluation），必须评估趋势产生的净影响是建设性还是破坏性的，严禁偷换为成因说明或政策报告。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw08_sl1_pos_neg",
                "branchTag": "pos_neg_judgement",
                "badge": "价值判断核心",
                "headlineZh": "Positive or Negative Development 防跑题铁律：评判“后果好坏（Impact）”，禁写“成因溯源（Why）”",
                "explanationZh": "当题干陈述一种既成趋势并追问 Is this a positive or negative development? 时，趋势“为什么发生”只是背景既定事实，不是得分点！主体段每一句中心句都必须带显性价值判断词（constructive / beneficial / detrimental / corrosive），论证该趋势给个人福祉、社会公平或生态可持续带来的净正负效应。",
                "formulaText": "This shift constitutes a largely [constructive / detrimental] development because it [generates net societal benefit / erodes public well-being].",
                "contrastivePair": {
                    "wrongSentence": "First, people order takeaway food every day because modern office hours are long and delivery apps offer cheap coupons.",
                    "wrongNoteZh": "掉入 Why 陷阱！整句都在解释外卖兴起的两个原因（加班长、优惠券多），对“这是好事还是坏事”只字未提！",
                    "rightSentence": "Routine reliance on takeaway meals represents a largely negative development, as ultra-processed menus and single-use plastic packaging simultaneously erode public nutrition and overload municipal landfills.",
                    "rightNoteZh": "精准扣住 largely negative development，从“侵蚀国民营养 + 加剧市政填埋场塑料负荷”双重后果立住负面定性！",
                },
                "microCheck": make_quick_check(
                    "iw08_s2_qc1",
                    "针对真题『In many countries, people now spend more free time watching short videos on mobile phones than reading books. Is this a positive or negative development?』，哪句主体段首句 100% 切题？",
                    "This shift towards short-form video is a largely detrimental trend as rapid visual stimuli erode deep reading focus.",
                    [
                        (
                            "The main reason why people prefer short mobile videos today is that smartphones are affordable and wireless networks are everywhere.",
                            "滑向分析“为什么大家爱刷短视频”的技术价格原因，完全没有评价该趋势是正面还是负面。",
                            "ielts:task2_pos_neg_drift",
                        ),
                        (
                            "There are several effective solutions that secondary schools and parents can adopt to encourage teenagers to read more classic novels.",
                            "擅自把价值评估改写成“学校与家长的督促阅读对策”，偏离了题干设问方向。",
                            "ielts:task2_hybrid_twopart",
                        ),
                        (
                            "Some people enjoy watching funny short clips before sleeping, whereas other citizens still like buying printed books at weekends.",
                            "仅平铺直叙不同人群的娱乐偏好现象，缺乏作者本人对该趋势好坏的规范性定性。",
                            "ielts:task2_position",
                        ),
                    ],
                    "直接对趋势作出 largely detrimental trend 的价值裁决，并指出“快速视觉刺激侵蚀深度阅读专注力”的负面认知后果。",
                ),
            },
            {
                "sliceId": "iw08_sl2_stance",
                "branchTag": "stance_calibration",
                "badge": "立场校准核",
                "headlineZh": "Agree/Disagree 审题拆弹：狙击题干绝对词（only / best / unnecessary），杜绝 50/50 骑墙",
                "explanationZh": "遇到含绝对限定词的题干（如 'The best way to improve road safety is stricter punishment' 或 'Foreign language classes are completely unnecessary'），最优雅的 Band 7.5+ 立场是『定向反驳绝对词（Largely disagree with the claim that X is the sole/best measure）』：承认 X 有局部辅助作用，但主立场鲜明认定其绝非唯一或最佳方案，全程绝不摇摆！",
                "formulaText": "While [X] plays a supplementary role, I largely disagree that it represents the [sole / optimal] solution, as [Y] addresses the root cause far more effectively.",
                "contrastivePair": {
                    "wrongSentence": "Every coin has two sides, so I agree fifty percent and disagree fifty percent with this statement.",
                    "wrongNoteZh": "考场头号自杀句！陈腐套话 + 五五开拒绝表态，TR 项“立场是否清晰一贯”直接判 5 分。",
                    "rightSentence": "While stiffer traffic fines deter reckless speeding to some degree, I largely disagree that punishment alone is the most effective way to guarantee road safety.",
                    "rightNoteZh": "精准咬住题干绝对最高级 the most effective way 实施外科手术式反驳，主次分明、严密得体。",
                },
                "microCheck": make_quick_check(
                    "iw08_s2_qc2",
                    "面对题干『Printed newspapers and books will soon become completely obsolete because digital media are free. To what extent do you agree or disagree?』，哪句首段表态最具 Band 8.0 思辨张力？",
                    "While free digital outlets dominate breaking news, I disagree that print will vanish entirely given its value for deep reading.",
                    [
                        (
                            "Digital media and printed books both have their own pros and cons, so it is completely impossible for anyone to judge which side will win.",
                            "借口“各有优劣无法判断”拒绝给出明确同意或反对程度，属于典型的骑墙弃权表态。",
                            "ielts:task2_position",
                        ),
                        (
                            "Many commuters read digital news today mainly because mobile phones are light to carry on crowded underground trains every weekday morning.",
                            "只描述通勤族用手机看新闻的便利原因，并未回应“纸质出版物是否会彻底消亡”的核心断言。",
                            "ielts:task2_pos_neg_drift",
                        ),
                        (
                            "Nowadays, the question of whether digital media will replace printed newspapers has attracted widespread public attention across modern society.",
                            "仅套用零信息量的空洞背景引入套话，完全没有对题干 completely obsolete 绝对断言给出同意或反对立场。",
                            "ielts:task2_cliche_template",
                        ),
                    ],
                    "先承认数字媒体在即时新闻上的主导地位，随即精准反驳题干绝对词 completely obsolete，立住纸质出版物在深度阅读上的持久价值。",
                ),
            },
            {
                "sliceId": "iw08_sl3_concession",
                "branchTag": "concession_refutation",
                "badge": "让步反驳核",
                "headlineZh": "70/30 让步—反杀齿轮（Granted...; nevertheless, this view overlooks...）",
                "explanationZh": "很多考生一写让步段就翻车：花 100 词把反方夸得天花乱坠却不反驳，写完变成自己打自己脸！铁律：只要写了让步（Granted / Admittedly），必须在**同一段内**立刻用 nevertheless / yet + overlooks / fails to account for / can be mitigated by 当场卸掉反方杀伤力，把重心稳稳拉回你的 70% 主立场！",
                "formulaText": "Granted, [opposing point holds narrow validity]; nevertheless, this argument overlooks [deeper flaw / straightforward mitigation].",
                "contrastivePair": {
                    "wrongSentence": "On the one hand, banning private cars will destroy the economy and ruin workers' lives. On the other hand, I totally support banning cars.",
                    "wrongNoteZh": "前句把禁车说成“毁灭经济与民生”且毫无反驳，后句却说“我完全支持禁车”，严重精神分裂式自相矛盾！",
                    "rightSentence": "Granted, restricting downtown car access causes temporary inconvenience for delivery drivers; nevertheless, designated off-peak loading windows easily resolve this friction without undermining cleaner air.",
                    "rightNoteZh": "承认“送货短暂不便”，紧接着当场给出“错峰装卸窗口即可轻松化解”，反方顾虑瞬间归零，主立场纹丝不动！",
                },
                "microCheck": make_quick_check(
                    "iw08_s2_qc3",
                    "你的主立场是『大学应当要求所有理工科学生选修基础伦理与人文课程（Agree）』。在让步反驳段中，哪组句子做到了“退半步、进两步”而不自相矛盾？",
                    "Admittedly, humanities modules take a small share of lab hours; nevertheless, they stop engineers deploying technologies blind to ethics.",
                    [
                        (
                            "Admittedly, mandatory humanities courses waste precious laboratory time and make engineering graduates fail to find technical jobs in big firms.",
                            "把反方代价无限夸大成“浪费宝贵时间且导致找不到工作”且毫无反驳，等于亲手推翻自身主立场。",
                            "ielts:task2_concession",
                        ),
                        (
                            "Firstly, natural science is very important for national GDP. Secondly, literature and history are also very beautiful subjects for human souls.",
                            "两句平行喊口号，既无让步与反杀的逻辑咬合，又流于“两边都重要”的五五开拼盘。",
                            "ielts:task2_position",
                        ),
                        (
                            "Some university students enjoy physics experiments very much, while other students prefer reading ancient philosophy novels in quiet libraries.",
                            "离题描述学生个人兴趣爱好差异，未触及“理工科是否应必修伦理人文课”的制度必要性。",
                            "ielts:task2_pos_neg_drift",
                        ),
                    ],
                    "将反方论点降格为“仅占用少量实验课时（small share）”，随即用“防止工程师在缺乏伦理审视下部署技术”完成高维反杀。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw08_bac_posneg",
            "title": "超市自助收银自动化（Positive or Negative Development）：从骑墙跑题到 70/30 价值裁决",
            "promptContextZh": "真题靶向：Many supermarkets and retail stores are replacing human cashiers with automated self-checkout machines. Is this a positive or negative development?",
            "beforeLabel": "Band 5.5 骑墙表态 + 成因跑题原稿",
            "draftBefore": _IW08_BEFORE,
            "afterLabel": "Band 7.5 明确价值定性 + 70/30 让步反驳稿",
            "draftAfter": _IW08_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw08_sp1",
                    _IW08_BEFORE,
                    _IW08_AFTER,
                    "Nowadays, many supermarkets replace human cashiers with self-checkout machines, and I partly agree this shift is positive and partly think it is negative equally.",
                    "As supermarkets replace human cashiers with self-service terminals, I contend that this shift is a largely positive development when staff help remains on hand.",
                    "TR 显性立场消解骑墙",
                    "混用 Agree/Disagree 话术写出 partly positive and partly negative equally 的五五开骑墙表态，直接丧失清晰价值判断立场。",
                    "保留超市自助收银替换人工收银的核心主干，用 I contend that this shift is a largely positive development 明确落锤主立场并附辅助人员边界条件。",
                ),
                make_surgery_point(
                    "iw08_sp2",
                    _IW08_BEFORE,
                    _IW08_AFTER,
                    "First, these machines are fast, however, they cut entry-level retail jobs and many elderly shoppers feel confused by touchscreen menus.",
                    "Granted, rapid automation can displace entry-level clerks and confuse older shoppers new to touchscreen menus; nevertheless, stores can ease these frictions by moving floor staff into helper roles.",
                    "CC + GRA 让步反杀与标点",
                    "既犯了逗号直接拼接副词 however 的 Comma Splice 语法硬伤，又把裁减基层岗位与老年顾客触屏困惑晾在句尾不加化解，削弱自身立场。",
                    "先用 Granted 客观承认基层岗位调整与老年顾客操作摩擦，随即以分号 + nevertheless 给出“店员转岗现场协助即可缓解”的段内反杀。",
                ),
                make_surgery_point(
                    "iw08_sp3",
                    _IW08_BEFORE,
                    _IW08_AFTER,
                    "Second, supermarkets install automated payment lanes mainly because young people enjoy trying trendy digital screens during peak hours.",
                    "Crucially, automated payment lanes shorten peak-hour queues and lower store operating costs, helping grocers curb food price rises while freeing staff for stock and customer service.",
                    "TR 纠偏成因溯源跑题",
                    "滑向解释“为什么超市要装自助通道（年轻人爱尝鲜电子屏）”，偏离了题干“评估该趋势经济社会后果好坏”的设问靶心。",
                    "锁定同一 automated payment lanes 与 peak-hour 场景，扭转为“缩短高峰排队、降低门店运营成本以平抑食品涨幅、释放人力转向理货与客服”三大正面净效益。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "is a largely positive development",
                    "zh": "总体上是一项积极正面的发展趋势",
                    "exampleEn": "Cross-border digital trade is a largely positive development for small regional manufacturers.",
                    "exampleZh": "跨境数字贸易对地方小型制造商而言总体上是一项积极正面的发展趋势。",
                },
                {
                    "phrase": "ease these frictions",
                    "zh": "缓解并化解这些转型摩擦",
                    "exampleEn": "Targeted retraining grants help displaced retail clerks ease these frictions during store automation.",
                    "exampleZh": "定向再培训补贴帮助转岗零售店员在门店自动化过程中缓解这些转型摩擦。",
                },
                {
                    "phrase": "lower store operating costs",
                    "zh": "降低门店日常运营成本",
                    "exampleEn": "Energy-efficient refrigeration and digital inventory tracking lower store operating costs across grocery chains.",
                    "exampleZh": "节能冷链与数字化库存追踪降低了连锁超市的门店日常运营成本。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw08_s3_d1",
                "tierLabel": "locate",
                "branchTag": "pos_neg_judgement",
                "errorTags": ["ielts:task2_pos_neg_drift"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "审题排雷：识别 Positive/Negative 题型“写原因忘评判”陷阱",
                    "questions": [
                        make_mcq_question(
                            "iw08_s3_d1_q1",
                            "真题：『In many societies, couples are choosing to have children much later in life. Is this a positive or negative development?』下列哪个分段大纲犯了致命的『只讲成因忘记价值评判』跑题错误？",
                            "主体段一剖析高房价与职场竞争如何迫使年轻人推迟生育；主体段二分析现代避孕普及与高等教育年限延长为何导致晚育",
                            [
                                (
                                    "主体段一承认晚育会增加高龄产科医疗风险与代际抚养压力；主体段二论证父母在财务与心理成熟后育儿能提供更稳固的成长环境，判定总体偏正面",
                                    "全程聚焦晚育对医疗、家庭与儿童成长的利弊影响评估并给出明确正面倾向，审题非常精准。",
                                    "ielts:task2_pos_neg_drift",
                                ),
                                (
                                    "主体段一评估成熟的职业与经济储蓄对儿童早期教育质量的正面支撑；主体段二警示人口生育率跌破更替水平对养老金体系的长期负面冲击，权衡后倾向负面",
                                    "从微观育儿质量与宏观养老金可持续性双维度衡量净社会后果，完全契合价值判断题型契约。",
                                    "ielts:task2_pos_neg_drift",
                                ),
                                (
                                    "主体段一剖析推迟生育如何加剧老龄化劳动力短缺；主体段二进一步评估年轻家庭因祖辈年迈而丧失隔代照料支持的连锁负担，一贯论证该趋势弊大于利",
                                    "两段分别从宏观劳动力结构与微观家庭照料负担论证晚育的负面效应，立场一贯且切题。",
                                    "ielts:task2_pos_neg_drift",
                                ),
                            ],
                            "把两段全写成“为什么晚育（房价高、读书久）”，通篇未评价晚育究竟是好事还是坏事，会在 TR 项直接被判偏离设问核心。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw08_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "stance_calibration",
                "errorTags": ["ielts:task2_position", "ielts:task2_cliche_template"],
                "drill": make_spot_and_fix_choice(
                    "清除 50/50 骑墙表态与空泛和稀泥句式（训练 1）",
                    "尽管居家远程办公在初期需要企业升级数据安全规范，但我坚定认为这一趋势对员工福祉与城市减排总体利大于弊。",
                    [
                        "Although remote working requires firms",
                        "to upgrade data security protocols initially,",
                        "I partly agree and partly disagree equally with this trend",
                        "regarding employee well-being and urban emissions.",
                    ],
                    2,
                    "I maintain that this shift brings predominantly positive outcomes",
                    [
                        (
                            "this workplace trend brings both positive effects and negative drawbacks",
                            "仅平铺陈述正反影响并存，未给出 predominantly positive 的明确轻重倾向裁决。",
                            "ielts:task2_position",
                        ),
                        (
                            "many companies buy cloud software because laptops are cheaper today",
                            "突然滑向解释“为什么企业买软件”的无关背景原因，既丢了主句立场又与后文介词短语脱节。",
                            "ielts:task2_pos_neg_drift",
                        ),
                        (
                            "I am strongly agree that this shift brings positive outcomes",
                            "agree 是实义动词而非形容词，前面误加系动词 am 属于严重基础词性语法错误。",
                            "core:grammar_g01",
                        ),
                    ],
                    "Although remote working requires firms to upgrade data security protocols initially, I maintain that this shift brings predominantly positive outcomes regarding employee well-being and urban emissions.",
                    "剔除“一半同意一半反对”的五五开骑墙表态，用 I maintain that... brings predominantly positive outcomes 明确立住 70/30 价值主立场。",
                    grammar_hint="定位主句位置逃避表态的陈腐骑墙套话，将其替换为立场鲜明的价值判断主句谓语。",
                    error_tag="ielts:task2_position",
                ),
            },
            {
                "drillId": "iw08_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "concession_refutation",
                "errorTags": ["ielts:task2_concession", "core:comma_splice"],
                "drill": make_spot_and_fix_choice(
                    "修复让步反驳句中的 however 逗号粘连硬伤（训练 2）",
                    "诚然，免费开放国家博物馆会减少直接门票收入；然而，这一资金缺口完全可以通过周边文创消费与市政旅游税收加以弥补。",
                    [
                        "Granted, abolishing museum entry fees",
                        "eliminates direct ticket revenue",
                        ", however, this fiscal shortfall can easily be offset",
                        "by cultural merchandise sales and increased municipal tourism receipts.",
                    ],
                    2,
                    "; nevertheless, this fiscal shortfall can easily be offset",
                    [
                        (
                            ", moreover, losing ticket income places severe strain on museum budgets",
                            "既未修复逗号粘连，又顺着让步继续放大资金压力而未做反驳，削弱了支持免票的主立场。",
                            "ielts:task2_concession",
                        ),
                        (
                            "; therefore, museums should immediately double ticket prices for children",
                            "逻辑方向彻底反转，从让步反驳滑向与主立场背道而驰的涨价结论。",
                            "ielts:task2_position",
                        ),
                        (
                            ", despite this fiscal shortfall can easily be offset",
                            "despite 是介词而非连词，后面不能直接引导带情态动词谓语 can be offset 的完整分句。",
                            "core:verb_valency",
                        ),
                    ],
                    "Granted, abolishing museum entry fees eliminates direct ticket revenue; nevertheless, this fiscal shortfall can easily be offset by cultural merchandise sales and increased municipal tourism receipts.",
                    "however / nevertheless 属于副词性连接词而非并列连词，连接两个独立主谓分句时前方必须使用分号（; nevertheless,）或句号。",
                    grammar_hint="观察前后两个独立完整分句之间的标点：副词性转折词前方仅用逗号会造成典型 Comma Splice 硬伤。",
                    error_tag="core:comma_splice",
                ),
            },
            {
                "drillId": "iw08_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "pos_neg_judgement",
                "errorTags": ["ielts:task2_pos_neg_drift"],
                "drill": make_spot_and_fix_choice(
                    "扭转 Positive/Negative 主体段“只讲成因不作评判”病灶（训练 3）",
                    "无现金支付的普及总体上是一项积极的社会进步，因为可追溯的数字账单能遏制地下逃税并显著降低小微商户的现金保管风险。",
                    [
                        "The widespread adoption of cashless payments",
                        "happens mainly because young consumers own modern smartphones,",
                        "as traceable digital transactions curb tax evasion",
                        "and reduce cash-handling security risks for small merchants.",
                    ],
                    1,
                    "constitutes a broadly positive societal advancement,",
                    [
                        (
                            "was introduced by commercial banks across major cities a decade ago,",
                            "跑偏去叙述无现金支付的推广背景，完全回避了题干要求的 positive or negative 价值裁决。",
                            "ielts:task2_pos_neg_drift",
                        ),
                        (
                            "brings equal benefits and drawbacks that are hard to judge today,",
                            "五五开和稀泥拒绝给出价值倾向，且与后文纯粹论证正面效益的 as 原因从句逻辑冲突。",
                            "ielts:task2_position",
                        ),
                        (
                            "constitute a broadly positive societal advancement,",
                            "主语核心词 adoption 为不可数单数名词，谓语动词漏加第三人称单数 -s 构成主谓不一致。",
                            "core:subject_verb_agreement",
                        ),
                    ],
                    "The widespread adoption of cashless payments constitutes a broadly positive societal advancement, as traceable digital transactions curb tax evasion and reduce cash-handling security risks for small merchants.",
                    "删掉离题解释“因为年轻消费者拥有智能手机”的成因描述，直接用 constitutes a broadly positive societal advancement 立住价值评判。",
                    grammar_hint="后半句 as 从句正在论证遏制逃税与降低风险的正面效益，检查主句谓语是否误写成了无关的成因描述。",
                    error_tag="ielts:task2_pos_neg_drift",
                ),
            },
            {
                "drillId": "iw08_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "stance_calibration",
                "errorTags": ["ielts:task2_position"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "精准狙击题干绝对限定词（only / sole / best）",
                    "questions": [
                        make_mcq_question(
                            "iw08_s3_d5_q1",
                            "题干断言：『Increasing the price of petrol is the best way to solve growing traffic and pollution problems. To what extent do you agree or disagree?』下列哪种审题破题策略最严密？",
                            "锁定绝对词 the best way：承认涨油价有短期抑制作用，但论证缺乏高密度公交替代时单靠涨价低效且伤及工薪层，故不同意其为最佳方案",
                            [
                                (
                                    "完全忽略题干中的最高级限定词 the best way，整篇花三百词科普汽车尾气中的二氧化碳如何导致全球变暖与北极冰川融化",
                                    "脱离“涨油价是否为最佳治理手段”的政策比较核心，滑向无关的温室效应自然常识科普。",
                                    "ielts:task2_pos_neg_drift",
                                ),
                                (
                                    "采取全盘否定极端策略：宣称提高汽油价格对抑制私家车出行没有任何作用，因为燃油成本波动完全不会影响任何驾驶者的日常通勤选择",
                                    "违背基本价格弹性规律作极端全盘否定，论点过于武断且难以用现实经济机制自圆其说。",
                                    "ielts:task2_position",
                                ),
                                (
                                    "在首段断言提高油价是解决交通拥堵最有效的核心政策，写到第三段却又改口总结说大力扩建地铁网络其实比提高油价有效得多",
                                    "首段肯定涨油价为最有效手段与第三段承认扩建地铁更有效正面冲突，导致全文立场前后坍塌。",
                                    "ielts:task2_position",
                                ),
                            ],
                            "紧扣绝对词 the best way 展开“局部有效但绝非最优（需公共交通配套为前提）”的限定性反驳，是冲击 TR 7.5+ 的黄金范式。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw08_s3_d6",
                "tierLabel": "transform",
                "branchTag": "concession_refutation",
                "errorTags": ["ielts:task2_concession"],
                "drill": make_causal_chain(
                    "70/30 段内『先退一步承认 → 当场揭穿盲区』让步反杀链",
                    [
                        "诚然，严格限制市中心私家车通行在短期内会给部分沿街商铺带来客流调整阵痛",
                        "然而这一反对意见忽视了慢行步行街区对家庭休闲消费的长期集聚拉动效应",
                        "因此环保交通改造并不会削弱城市商业活力",
                    ],
                    "[0], restricting downtown car entry causes short-term adjustment pressure for certain retailers; nevertheless, this objection [1] how pedestrian-friendly streets boost family leisure spending over the long run.",
                    ["Granted", "overlooks"],
                    ["Therefore", "amplifies", "Because"],
                ),
            },
            {
                "drillId": "iw08_s3_d7",
                "tierLabel": "transform",
                "branchTag": "concession_refutation",
                "errorTags": ["ielts:task2_concession"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "让步反驳段首标志副词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "____, instant translation software handles routine tourist enquiries efficiently; nevertheless, relying solely on algorithms cannot cultivate genuine cross-cultural empathy.",
                    "answers": [["Admittedly", "Granted", "Undeniably"]],
                    "explanation": "与后半句分号后的 nevertheless 构成经典 70/30 让步反驳结构时，句首最地道的单字学术让步副词为 Admittedly 或 Granted。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw08_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "concession_refutation",
                "errorTags": ["core:comma_splice", "ielts:task2_concession"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "70/30 让步反驳标点与衔接实战修复",
                    "zhIntent": "诚然，建造高铁网络需要巨额前期财政投入；然而，跨区域通勤提速带来的长期经济产出远超初期建设成本。",
                    "segments": [
                        "Admittedly,",
                        "constructing high-speed rail networks demands substantial upfront expenditure",
                        ", however,",
                        "the long-term economic dividends of faster regional connectivity far outweigh initial construction costs.",
                    ],
                    "flawedSegmentIndex": 2,
                    "grammarHint": "前后均为包含独立主谓结构的完整句子，检查中间连接副词前方的标点是否构成了逗号粘连。",
                    "fixMode": "input",
                    "acceptedFixes": ["; however,", "; nevertheless,", "; nonetheless,", ", yet"],
                    "correctedFullSentence": "Admittedly, constructing high-speed rail networks demands substantial upfront expenditure; nevertheless, the long-term economic dividends of faster regional connectivity far outweigh initial construction costs.",
                    "explanationZh": "连接两个完整独立分句时，副词连接词前方必须改逗号为分号（; however, / ; nevertheless,），或改用并列连词 , yet。",
                    "errorTag": "core:comma_splice",
                },
            },
            {
                "drillId": "iw08_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "pos_neg_judgement",
                "errorTags": ["ielts:task2_pos_neg_drift", "ielts:task2_concession"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "Positive or Negative Development 70/30 价值判断主体段（80–120 词）",
                    "taskType": "task2_body",
                    "prompt": "In many countries, young professionals increasingly change jobs every few years instead of staying with one employer for their entire career. Is this a positive or negative development? Write one 80 to 120 word body paragraph evaluating why this trend is predominantly positive (or predominantly negative), incorporating a brief concession and refutation within the same paragraph without drifting into mere cause explanation.",
                    "mustUse": ["nevertheless", "development"],
                    "minWords": 80,
                    "maxWords": 120,
                    "modelParagraph": "Frequent career mobility among young professionals constitutes a predominantly positive development for both workforce innovation and individual career growth. Granted, higher staff turnover obliges employers to spend extra resources on onboarding and succession planning; nevertheless, firms can contain these costs through clear handover records while gaining fresh cross-industry expertise from new recruits. More importantly, moving across diverse workplace cultures prevents early-career stagnation, enabling young specialists to broaden their technical skills and negotiate fairer pay. Consequently, dynamic job mobility fosters an adaptable labour market far better equipped for rapid technological change.",
                    "checklist": [
                        "首句直接对职业流动趋势作出 predominantly positive/negative development 的明确价值裁决（零骑墙）",
                        "全文聚焦“对企业创新与个人抗风险能力的后果评估”，绝未跑偏写成“为什么年轻人爱跳槽”的成因说明文",
                        "包含紧凑的段内让步与当场反杀（Granted...; nevertheless...），分号衔接零 Comma Splice",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw08_1",
                "cardType": "rule",
                "ruleTitleZh": "Positive or Negative Development 价值判断防跑题铁律",
                "coreFormula": "正面回应净后果好坏（constitutes a largely constructive / detrimental development because [社会/个体净效应]），严禁滑向解释 Why it happens",
                "pitfallSummaryZh": "见到 Is this a positive or negative development?，解释“该趋势为什么出现”得零分；必须在首段及各主体段中心句持续输出“建设性还是破坏性”的后果评估。",
                "remediationRoute": {
                    "unitId": "IW08",
                    "atomId": "atom:ielts:writing_iw08",
                    "stageIndex": 2,
                    "sliceId": "iw08_sl1_pos_neg",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW08&stage=2",
                    "labelZh": "回看 IW08 Positive/Negative 防成因跑题与自助收银手术卡",
                },
                "variants": [
                    make_variant(
                        "iw08_dep1_v1",
                        "遇到真题『More universities now deliver lectures entirely online rather than in physical lecture halls. Is this a positive or negative development?』，下列哪种写法属于典型的成因溯源审题跑题？",
                        "用整整两段详细解释高速光纤普及与大学扩招教室不够用是如何促使高校纷纷把课程搬到网上的",
                        [
                            (
                                "论证全线上授课虽节省宿舍通勤开支，但严重削弱实验室实操协作与同辈学术碰撞，故总体属于负面趋势",
                                "紧扣线上化对教学质量与同伴协作的净负面效应展开价值评估，完全切题。",
                                "ielts:task2_pos_neg_drift",
                            ),
                            (
                                "评估全线上教学打破地域壁垒让偏远学子共享名校师资的结构性红利，同时指出可通过线下研讨小组弥补社交缺失，判定总体偏正面",
                                "既给出了清晰的偏正面价值定性，又包含严谨的弊端可缓解论证，切题度极高。",
                                "ielts:task2_pos_neg_drift",
                            ),
                            (
                                "从学术专注度下滑与毕业生职场沟通软技能退化两个维度切入，一贯论证完全取消线下大课弊大于利",
                                "双维度均围绕“该趋势产生的危害后果”进行规范性价值判断，精准命中题干要求。",
                                "ielts:task2_pos_neg_drift",
                            ),
                        ],
                        "题干没有问 Why are universities doing this?，只解释光纤普及与教室紧张而不评判教育后果好坏，属于典型的成因跑题。",
                        example_sentence="Replacing all physical seminars with recorded videos represents a detrimental development for collaborative inquiry.",
                        example_zh="用录播视频全面取代线下研讨课对协作探究而言是一项负面发展趋势。",
                    ),
                    make_variant(
                        "iw08_dep1_v2",
                        "在 Positive or Negative Development 题型的首段表态句中，下列哪句最清晰地履行了价值裁决职责？",
                        "While payment apps require strict privacy rules, moving towards cashless retail is a largely positive development.",
                        [
                            (
                                "Moving towards cashless retail brings both notable benefits and serious drawbacks, so its overall impact depends entirely on different shoppers.",
                                "以“利弊并存、完全看不同消费者”回避总体正负倾向裁决，违反 TR 项全程保持清晰立场的核心要求。",
                                "ielts:task2_position",
                            ),
                            (
                                "Cashless payment apps became popular over the past decade mainly because smartphones are cheap and major banks promote QR codes.",
                                "只陈述了普及的历史与商业成因，只字未提该趋势究竟是 positive 还是 negative。",
                                "ielts:task2_pos_neg_drift",
                            ),
                            (
                                "In this essay, I will first analyse the causes of mobile payments and then propose three government laws to regulate commercial banks.",
                                "把价值判断文误写成了 Causes & Solutions 政策报告文，文体与任务方向彻底错位。",
                                "ielts:task2_hybrid_twopart",
                            ),
                        ],
                        "用 While 从句做精准风控限定，主句旗帜鲜明落锤 largely positive development，立场稳健且有思辨深度。",
                        example_sentence="The transition towards a cashless retail economy is a predominantly positive development.",
                        example_zh="向无现金零售经济的转型总体上是一项积极的发展趋势。",
                    ),
                    make_variant(
                        "iw08_dep1_v3",
                        "当题干包含绝对词（如 'The only effective way to reduce youth crime is harsher prison sentences. Agree or disagree?'）时，最稳健的破题策略是？",
                        "定向反驳绝对词 only：承认监禁对重罪有威慑力，但指出缺乏教育与就业帮扶无法根治初犯，故不同意其为唯一途径",
                        [
                            (
                                "首段写完全同意重判坐牢是唯一有效的办法，主体段二却大谈职业技能教育比坐牢有效得多，结尾总结说两者其实一样重要",
                                "首尾与主体段立场自相矛盾（self-contradictory），会导致 TR 与 CC 双双跌入 5.5 分。",
                                "ielts:task2_position",
                            ),
                            (
                                "为反驳题干而走向另一极端，断言监禁刑罚对遏制恶性违法毫无威慑作用，主张全面取消针对暴力重罪的监禁惩戒",
                                "为反驳绝对词而滑向违背法治常识的极端全盘否定，论据难以自圆其说且易留明显漏洞。",
                                "ielts:task2_position",
                            ),
                            (
                                "完全避开重刑是否有用的核心争论，整篇只花三百词分析贫困社区单亲家庭为什么容易出现青少年逃学和沉迷网络现象",
                                "只分析犯罪成因却未回应 harsher prison sentences 是否为唯一有效手段，属于审题偏离。",
                                "ielts:task2_pos_neg_drift",
                            ),
                        ],
                        "抓住题干绝对词 only / best / completely 做“承认局部辅助价值 + 否定唯一排他性”的校准反驳，既严密又极易展开高分段落。",
                        example_sentence="While custodial sentences deter violent offences, punitive measures alone cannot address the root causes of youth delinquency.",
                        example_zh="尽管监禁刑罚能威慑暴力犯罪，但单靠惩罚措施无法根治青少年违法行为的根源。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw08_2",
                "cardType": "rule",
                "ruleTitleZh": "70/30 段内让步—反杀铁律（有让步必有当场拆解）",
                "coreFormula": "Granted / Admittedly, [反方局部合理点]; nevertheless, [this view overlooks 深层盲区 / targeted safeguards easily mitigate 此摩擦].",
                "pitfallSummaryZh": "两大禁忌：① 让步段只夸反方不反驳，写完变成替对手辩护打自己脸；② 两个独立分句中间用 `, however,` 逗号粘连（必须用 `; however,` 或 `; nevertheless,`）。",
                "remediationRoute": {
                    "unitId": "IW08",
                    "atomId": "atom:ielts:writing_iw08",
                    "stageIndex": 2,
                    "sliceId": "iw08_sl3_concession",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW08&stage=2",
                    "labelZh": "回看 IW08 70/30 让步反杀齿轮与分号标点规范",
                },
                "variants": [
                    make_variant(
                        "iw08_dep2_v1",
                        "下列哪句让步反驳同时做到了『语法标点零硬伤』与『逻辑当场卸力不自相矛盾』？",
                        "Granted, heritage rules limit downtown high-rise density; nevertheless, adaptive reuse yields lasting tourism revenue.",
                        [
                            (
                                "Granted, preserving historic districts limits downtown office space, however, heritage buildings attract many foreign tourists.",
                                "在两个完整独立主谓句之间用逗号直接拼接副词 however，触犯经典 Comma Splice 标点硬伤。",
                                "core:comma_splice",
                            ),
                            (
                                "Admittedly, preserving old buildings severely restricts commercial office supply and makes downtown housing unaffordable for most workers.",
                                "把反方代价过度放大却未在同一句段内给出任何缓解或反驳逻辑，反而削弱了保护古建的主立场。",
                                "ielts:task2_concession",
                            ),
                            (
                                "Although preserving historic districts limits high-rise office capacity, but adaptive reuse generates enduring tourism revenue.",
                                "英文严禁从属连词 Although 与并列连词 but 在同一复合句中叠床架屋并用。",
                                "core:grammar_g01",
                            ),
                        ],
                        "分号 + nevertheless 语法无懈可击，且用“活化利用创造持久文旅收益”优雅化解了“限制市中心高层容积率”的局部代价。",
                        example_sentence="Granted, heritage conservation limits downtown high-rise density; nevertheless, adaptive reuse generates enduring cultural value.",
                        example_zh="诚然，遗产保护限制了市中心高层建筑密度；然而，古建活化利用能创造持久的文化价值。",
                    ),
                    make_variant(
                        "iw08_dep2_v2",
                        "在 70/30 观点文中，为什么要尽量避免把整整一大段全部用来赞美反方观点、直到下一段才转折？",
                        "缺少当场限缩与反驳会让反方论点在读者脑中喧宾夺主，极易造成前后两段立场割裂、看似五五开骑墙",
                        [
                            (
                                "因为雅思官方规定 Agree/Disagree 作文绝不允许提及任何一丁点反方合理之处，提了直接扣两分",
                                "官方 Band 8 描述恰恰鼓励周密回应反方顾虑（well-developed response），关键在于让步后必须当场反驳收权。",
                                "ielts:task2_concession",
                            ),
                            (
                                "因为让步副词 Admittedly 和 Granted 属于低俗口语词汇，正式学术论文严禁使用这两个词",
                                "Admittedly 与 Granted 是最地道、正式度极高的学术让步衔接副词。",
                                "ielts:task2_cohesion_mechanical",
                            ),
                            (
                                "因为一旦在主体段出现让步转折词，阅卷考官就会认定文章论证结构松散并在连贯与衔接维度直接降档",
                                "恰当使用段内让步转折恰恰体现高阶逻辑衔接能力，问题出在“只让步不反驳”而非让步结构本身。",
                                "ielts:task2_cohesion_mechanical",
                            ),
                        ],
                        "让步的唯一目的是展示思辨周密性并通过当场拆解反衬主立场更稳固，因此必须在段内闭环完成“退半步→进两步”的反杀。",
                        example_sentence="Admittedly, transition costs arise initially; nonetheless, targeted subsidies swiftly neutralise these short-term burdens.",
                        example_zh="诚然，初期会产生转型成本；尽管如此，定向补贴能迅速抵消这些短期负担。",
                    ),
                    make_variant(
                        "iw08_dep2_v3",
                        "当你在让步分句承认某项政策“存在执行漏洞或短期摩擦”后，哪类反杀谓语最能精准击穿反方论点？",
                        "nevertheless, this concern overlooks how targeted regulation can neutralise such risks",
                        [
                            (
                                "so we have no choice at all but to abandon this policy and admit both sides are totally right",
                                "非但没有反杀，反而缴械投降放弃主立场，退回五五开和稀泥。",
                                "ielts:task2_position",
                            ),
                            (
                                "and moreover, such administrative hurdles make the policy difficult to enforce across major cities",
                                "非但没有拆解反方顾虑，反而顺着让步继续叠加政策执行困难，等于替对手辩护并削弱自身主立场。",
                                "ielts:task2_concession",
                            ),
                            (
                                "however, every policy in modern society inevitably brings unsolved problems that people must accept",
                                "被动承认“问题无法解决只能忍受”属于无效消极应付，未能指出具体监管手段如何化解该风险。",
                                "ielts:task2_concession",
                            ),
                        ],
                        "用 overlooks how targeted regulation can neutralise such risks 点明“该摩擦完全可通过定向监管消除，不构成否定政策的理由”。",
                        example_sentence="This objection overlooks how straightforward regulatory safeguards can neutralise data privacy risks.",
                        example_zh="这一反对意见忽视了常规监管保障措施完全可以化解数据隐私风险。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IW09: Task 2 双边讨论类（Discuss Both Views & Own Opinion）：客观归因与第三问显性落锤
# =============================================================================

_IW09_BEFORE = (
    "Universities must only teach practical job skills because graduates need high salaries immediately. "
    "On the other hand, pure theoretical science is much more important than job training and builds human "
    "civilisation. In conclusion, different people have different opinions on university subjects, and every "
    "student should decide freely for themselves."
)

_IW09_AFTER = (
    "Supporters of career-focused degrees argue that universities owe fee-paying students practical job "
    "skills that ease their entry into tough labour markets. Conversely, defenders of pure academic study "
    "maintain that curiosity-led inquiry in history, philosophy, and basic science drives long-term "
    "breakthroughs that narrow job training cannot foresee. In conclusion, I contend that higher education "
    "best serves society when universities protect core academic subjects while offering optional work "
    "placements to build career readiness."
)

IW09: Dict[str, Any] = {
    "unitId": "IW09",
    "atomId": "atom:ielts:writing_iw09",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 9,
    "code": "IW09",
    "titleZh": "Task 2 双边讨论类（Discuss Both Views & Own Opinion）：客观归因与第三问显性落锤",
    "subtitleZh": "用第三人称客观归因切分“他人观点 vs 我的立场”，拒绝漏答第三问或两边裸奔自相矛盾",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.9"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么双边讨论写了正反两大段，考官却判“Self-contradictory & no clear personal opinion（TR 5.0）”？",
        "scenarioContextZh": "Discuss both these views and give your own opinion 实际上包含 **3 项强制任务**（讨论甲方 + 讨论乙方 + 给出你自己的明确立场）！5.5 分考生常犯两大死穴：① 主体段不加第三人称归因主语，直接裸写“大学必须只教工作技能”，下一段又裸写“纯学术比工作重要得多”，考官看成作者自己前后打脸；② 结尾写“仁者见仁，大家自己选”，彻底漏答第三问！",
        "contrastivePair": {
            "wrongSentence": " Zoos are cruel prisons for wild animals. On the other hand, zoos are wonderful sanctuaries that save endangered species.",
            "wrongNoteZh": "两句均无第三人称归因主语，全都像作者本人的绝对断言，前后直接构成逻辑撞车！",
            "rightSentence": "Critics of captivity contend that cramped enclosures deprive wild animals of natural instincts, whereas conservationists argue that accredited zoos fund vital breeding programmes; in my view, ethical zoos remain justified only when conservation outweighs commercial display.",
            "rightNoteZh": "Critics contend... / conservationists argue... / in my view... 三方边界清清楚楚，第三问有明确裁决准绳！",
        },
        "cognitiveInsightZh": "双边讨论黄金三界碑：① 归因甲方（Advocates of X contend that... — 这是他们说的，不是我说的）；② 归因乙方（Conversely, proponents of Y maintain that...）；③ 显性落锤我方裁决（From my perspective / While both arguments carry weight, I am convinced that... — 首段预告 + 结尾/第二段末尾一锤定音）。",
        "entryQuickCheck": make_quick_check(
            "iw09_s1_qc",
            "在 Discuss both these views and give your own opinion 题型中，为什么主体段一开头必须使用 'Proponents of... argue that...' 等第三人称归因结构？",
            "明确标示正在客观转述一方阵营论据，避免与下段对立观点及个人立场发生冲突",
            [
                (
                    "因为雅思学术写作评分细则硬性规定双边讨论全文一个字母都不允许出现第一人称代词 I 或 my",
                    "常见谣言！第三问明确要求 give your own opinion，作者表态段必须清晰使用第一人称亮明立场。",
                    "ielts:task2_opinion_omission",
                ),
                (
                    "纯粹为了拼凑复杂宾语从句来拉长句子字数，让本来十个词能说完的简单道理膨胀到四十个词以上",
                    "归因从句不是为了注水凑字数，而是承担划分话语归属（Voice Attribution）的关键修辞功能。",
                    "ielts:task2_attribution",
                ),
                (
                    "只要在两个主体段开头都加上了第三人称归因外壳，结尾段就可以顺理成章省去作者本人的观点表态",
                    "加上双方归因只完成了前两项任务，省去个人观点表态依然会因漏答第三问在 TR 项受重罚。",
                    "ielts:task2_opinion_omission",
                ),
            ],
            "第三人称归因（Voice Attribution）是区分“转述社会争议方观点”与“作者本人主张”的核心语法界碑；而作者本人立场不仅能用 I/my，且必须显性写出！",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw09_sl1_attribution",
                "branchTag": "neutral_attribution",
                "badge": "双边机制 1",
                "headlineZh": "第三人称中立归因矩阵：让考官一秒分清“谁在说话（Voice Separation）”",
                "explanationZh": "讨论你不完全认同的那一方（通常放主体段一）时，句首与句中需持续保持客观归因标记（Advocates of... contend that... / Those who favour... point out that... / From this standpoint...），绝不能滑回无归因的绝对断言（X is definitely the best...）。",
                "formulaText": "Advocates of [View A] contend that [claim], pointing out that [mechanism]. Conversely, sceptics maintain that [View B].",
                "contrastivePair": {
                    "wrongSentence": "Strict censorship of violent films is completely necessary because teenagers always copy screen crimes.",
                    "wrongNoteZh": "写成作者本人的武断真理，等你下一段支持艺术分级自由时就会形成严重的自我否定！",
                    "rightSentence": "Supporters of tighter film censorship contend that restricting graphic content shields impressionable adolescents from imitating violent behaviour.",
                    "rightNoteZh": "用 Supporters of... contend that... 稳稳框定为正方阵营论点，客观公允且留足了下文转折空间。",
                },
                "microCheck": make_quick_check(
                    "iw09_s2_qc1",
                    "题目讨论『政府应投资高铁网络还是扩建城市道路』。若你本人支持高铁，在主体段一客观展开“扩建公路派”的理由时，哪句归因最得体？",
                    "Proponents of road upgrades argue that wider highways ease freight bottlenecks for suburban motorists.",
                    [
                        (
                            "Widening city roads is definitely the smartest transport policy because every modern family needs to drive private cars to work.",
                            "零归因直接作绝对化个人断言，等你下一段支持高铁时就会形成严重的逻辑自我打脸。",
                            "ielts:task2_attribution",
                        ),
                        (
                            "Short-sighted motorists wrongly insist that building wider urban roads will solve all metropolitan traffic congestion.",
                            "预置带偏见的贬义评判词（Short-sighted / wrongly insist），违背双边讨论客观转述一方论据的中立语域。",
                            "ielts:task2_attribution",
                        ),
                        (
                            "From my own driving experience, sitting in traffic on narrow roads feels frustrating compared with taking trains.",
                            "误切入第一人称个人驾车感受，既打乱第三方阵营客观归因，又偏离了扩建公路派的核心货运论据。",
                            "ielts:task2_fake_anecdote",
                        ),
                    ],
                    "既用 Proponents of road upgrades argue that... 清晰划清归因边界，又客观呈现了公路在货运上的合理机制，不扣帽子不打脸。",
                ),
            },
            {
                "sliceId": "iw09_sl2_steelman",
                "branchTag": "balanced_steelman",
                "badge": "双边机制 2",
                "headlineZh": "对称钢人化论证（Steelmanning）：拒绝把反方写成两行稻草人靶子",
                "explanationZh": "Band 7+ TR 要求『Both views are fully extended and supported』。即使你倾向乙方，主体段一对甲方的讨论也必须给足“核心诉求 + 现实运行机制 + 适用场景”（约 85–100 词），证明你真正理解甲方为何在特定条件下成立，而不是骂两句甲方愚蠢就匆匆收场。",
                "formulaText": "Body 1 (View A, ~90w): Neutral attribution -> plausible mechanism -> concrete scenario. Body 2 (View B, ~100w): Counter-attribution -> deeper mechanism.",
                "contrastivePair": {
                    "wrongSentence": "Some ignorant people want to host international sports events just to waste tax money on fireworks.",
                    "wrongNoteZh": "情绪化矮化反方（ignorant / just to waste money），属于“稻草人谬误”，考官会判定对 View A 缺乏公允充分展开。",
                    "rightSentence": "Advocates of hosting major sporting tournaments point out that global media exposure attracts inward tourism and accelerates overdue upgrades to municipal transport links.",
                    "rightNoteZh": "公允提炼出举办大型赛事方最具说服力的“国际曝光拉动旅游 + 倒逼市政交通基建升级”双重机制！",
                },
                "microCheck": make_quick_check(
                    "iw09_s2_qc2",
                    "双边讨论题：『有人认为犯罪率下降靠重刑威慑，有人认为靠教育与脱贫。』若你支持教育脱贫，主体段一应当如何公允展开“重刑威慑派”？",
                    "客观阐明严刑派逻辑：确定性刑期能威慑蓄意重罪并隔离高危惯犯以保护社区安全",
                    [
                        (
                            "只写一句话说有些人觉得重刑有用但这种想法早就彻底错了，然后把主体段一整段都拿来提前歌颂教育的好处",
                            "对甲方一笔带过并直接骂错属于“稻草人敷衍”，违反双边均需充分展开（both views fully extended）的评分要求。",
                            "ielts:task2_attribution",
                        ),
                        (
                            "用情绪化语言指责支持严刑者缺乏同情心，并武断宣称监禁刑罚对任何类型的违法行为都毫无威慑作用",
                            "情绪化道德贬损叠加违背法理常识的武断否定，严重破坏学术说服力与双边讨论客观性。",
                            "ielts:task2_attribution",
                        ),
                        (
                            "在主体段一用第一人称全力论证重刑是人类唯一正确的治罪良方不留余地，等到第二段再突然推翻自己改夸教育",
                            "不用第三人称归因框定，反而以第一人称把反方写成唯一真理，导致两段立场彻底崩裂。",
                            "ielts:task2_position",
                        ),
                    ],
                    "给足反方阵营“即时威慑蓄意重罪 + 隔离高危惯犯保护社区”的合理法理逻辑，才能达到 Band 7+ 对双边均衡深度的要求。",
                ),
            },
            {
                "sliceId": "iw09_sl3_verdict",
                "branchTag": "explicit_verdict",
                "badge": "双边机制 3",
                "headlineZh": "第三问显性落锤：首段亮牌 + 结尾/段末用第一人称裁决（拒绝“看情况和稀泥”）",
                "explanationZh": "在双边讨论中，如果全文只有 Some people think... Others believe... 而没有清晰的 I argue / In my view / From my perspective，考官会按“漏答 give your own opinion”将 TR 封顶在 5 分！最高效的落锤方式：① 首段末句提前亮明倾向；② 结尾段（或主体段二后半段）给出清晰的**裁决准绳**（可明确站一方，也可提出主次分明的制度整合方案，但绝不能写 'people can decide for themselves'！）。",
                "formulaText": "While both arguments carry weight, I am convinced that [clear verdict / prioritised integration with explicit condition].",
                "contrastivePair": {
                    "wrongSentence": "In conclusion, both views have reasonable points, and whether to work in big cities or small towns depends on each person.",
                    "wrongNoteZh": "典型的“踢皮球式废话结尾（depends on each person）”！等于拒绝回答 give your own opinion，前功尽弃。",
                    "rightSentence": "In conclusion, while provincial towns offer calmer living environments, I contend that young graduates benefit more from launching their careers in major cities where dense industry clusters accelerate skill acquisition.",
                    "rightNoteZh": "用 I contend that... 针对特定发展阶段给出毫不含糊的价值排序与理由，第三问稳稳拿满！",
                },
                "microCheck": make_quick_check(
                    "iw09_s2_qc3",
                    "双边讨论题探讨『环境保护主要由政府立法主导，还是由个人日常低碳习惯主导』。下列哪句结尾段最准确有力地完成了第三问落锤？",
                    "Ultimately, while green habits foster civic duty, I maintain that decarbonisation hinges on binding industrial laws.",
                    [
                        (
                            "To sum up, some citizens think governments should protect nature, while others believe individuals must act, so both views are right.",
                            "仅把题干正反分歧复述一遍并以“两边都对”和稀泥收尾，未给出任何有信息量的个人权重裁决。",
                            "ielts:task2_opinion_omission",
                        ),
                        (
                            "In conclusion, environmental degradation remains an urgent global challenge that requires further research and public discussion in future.",
                            "用“亟待未来进一步研究与讨论”的空泛套话收尾，完全回避了“政府立法与个人习惯究竟谁占主导”的核心设问。",
                            "ielts:task2_opinion_omission",
                        ),
                        (
                            "Overall, different countries face very different environmental situations, so it is completely impossible to judge which view is better.",
                            "用“情况不同无法判断”逃避表态，等同于主动放弃回答 give your own opinion 第三项任务。",
                            "ielts:task2_opinion_omission",
                        ),
                    ],
                    "用 I maintain that... hinges on... 给出明确的主次权重裁决（个人习惯为辅、政府重工业立法为主），告别五五开和稀泥。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw09_bac_discuss",
            "title": "大学职能双边讨论（职业技能 vs 纯粹学术）：从裸奔撞车到三界碑裁决",
            "promptContextZh": "真题靶向：Some people think universities should provide graduates with workplace skills, while others believe universities' true function is to give access to knowledge for its own sake. Discuss both these views and give your own opinion.",
            "beforeLabel": "Band 5.5 零归因撞车 + 漏答个人立场稿",
            "draftBefore": _IW09_BEFORE,
            "afterLabel": "Band 7.5 双边客观归因 + 显性整合裁决稿",
            "draftAfter": _IW09_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw09_sp1",
                    _IW09_BEFORE,
                    _IW09_AFTER,
                    "Universities must only teach practical job skills because graduates need high salaries immediately.",
                    "Supporters of career-focused degrees argue that universities owe fee-paying students practical job skills that ease their entry into tough labour markets.",
                    "TR + CC 甲方客观归因",
                    "缺乏归因主语且乱用绝对词 must only，听起来像作者本人的极端主张，与后文直接冲突。",
                    "补上 Supporters of career-focused degrees argue that... 归因外壳，保留 practical job skills 主干并升级为平稳融入竞争性就业市场。",
                ),
                make_surgery_point(
                    "iw09_sp2",
                    _IW09_BEFORE,
                    _IW09_AFTER,
                    "On the other hand, pure theoretical science is much more important than job training and builds human civilisation.",
                    "Conversely, defenders of pure academic study maintain that curiosity-led inquiry in history, philosophy, and basic science drives long-term breakthroughs that narrow job training cannot foresee.",
                    "TR + LR 乙方钢人化展开",
                    "同样零归因直接断言“纯科学比职训重要得多”，跟上一句正面撞车，且 builds human civilisation 大而空。",
                    "引入 defenders of pure academic study maintain that... 对称归因，点明基础学科探索支撑“窄化职训无法预见的长期突破”机制。",
                ),
                make_surgery_point(
                    "iw09_sp3",
                    _IW09_BEFORE,
                    _IW09_AFTER,
                    "In conclusion, different people have different opinions on university subjects, and every student should decide freely for themselves.",
                    "In conclusion, I contend that higher education best serves society when universities protect core academic subjects while offering optional work placements to build career readiness.",
                    "TR 第三问显性落锤",
                    "在结尾段用“不同人有不同看法、学生自己选”逃避个人观点表态，考官会直接按漏答第三问扣罚 TR 分数。",
                    "保留 In conclusion 结尾段功能对位，以 I contend that... 显性亮出作者裁决：守护核心学术学科，同时提供可选实习岗位以兼顾就业准备。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "ease their entry into tough labour markets",
                    "zh": "帮助他们平稳步入竞争激烈的就业市场",
                    "exampleEn": "Structured final-year internships help undergraduates ease their entry into tough labour markets.",
                    "exampleZh": "大四结构化实习项目帮助本科生平稳步入竞争激烈的就业市场。",
                },
                {
                    "phrase": "curiosity-led inquiry in",
                    "zh": "在……领域由求知欲驱动的基础探索",
                    "exampleEn": "Sustained public funding protects curiosity-led inquiry in theoretical physics and molecular biology.",
                    "exampleZh": "持续的公共财政拨款保护了理论物理与分子生物学领域由求知欲驱动的基础探索。",
                },
                {
                    "phrase": "offering optional work placements",
                    "zh": "提供可选的行业实习岗位",
                    "exampleEn": "Research universities can safeguard academic depth while offering optional work placements during summer terms.",
                    "exampleZh": "研究型大学可以在保障学术深度的同时，于暑期学期提供可选的行业实习岗位。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw09_s3_d1",
                "tierLabel": "locate",
                "branchTag": "neutral_attribution",
                "errorTags": ["ielts:task2_attribution"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "识别双边讨论“零归因自我打脸”病灶",
                    "questions": [
                        make_mcq_question(
                            "iw09_s3_d1_q1",
                            "某考生在双边讨论文中先写『Banning cars from city centres will destroy urban retail.』，下一段开头写『Banning cars from city centres revitalises shopping streets.』考官最核心的扣分诊断是？",
                            "两段均缺第三人称观点归因，使相反主张都成了作者本人的自相矛盾断言",
                            [
                                (
                                    "这两句话都没有强行套用过去完成时被动语态与倒装虚拟语气，因此在语法广度 GRA 项最高只能判四分",
                                    "客观陈述政策影响使用一般现在时/将来时完全恰当，病因在于话语归属缺失而非缺少虚拟倒装。",
                                    "core:grammar_g01",
                                ),
                                (
                                    "双边讨论题严禁在同一篇考场作文里同时谈论汽车禁令的负面商业担忧与正面街区收益，必须只挑一边写",
                                    "Discuss both views 恰恰要求公允讨论正反双方视角，只挑一边写会因漏掉半壁任务而直接降档。",
                                    "ielts:task2_attribution",
                                ),
                                (
                                    "作者没有在两段开头引用伦敦或巴黎市中心步行街每平方米商铺租金上涨的具体英镑小数统计数字",
                                    "雅思大作文从不要求背诵或编造精确商业租金统计，缺归因主语才是造成前后逻辑撞车的真凶。",
                                    "ielts:task2_fake_anecdote",
                                ),
                            ],
                            "不加归因主语直接裸写两个相反的绝对判断句，会让考官无法区分“社会争议方观点”与“作者立场”，直接触发逻辑自相矛盾扣分。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw09_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "neutral_attribution",
                "errorTags": ["ielts:task2_attribution"],
                "drill": make_spot_and_fix_choice(
                    "植入第三人称中立归因框架（训练 1）",
                    "主张对高糖零食征收重税的人士认为，价格杠杆能有效引导低收入家庭转向更健康的天然蔬果消费。",
                    [
                        "I personally believe without any doubt that",
                        "fiscal levies on ultra-processed snacks",
                        "can steer price-sensitive households towards healthier fresh produce,",
                        "whereas opponents fear regressive burdens on struggling shoppers.",
                    ],
                    0,
                    "Advocates of steeper sugar taxes contend that",
                    [
                        (
                            "Biased health officials aggressively insist that",
                            "掺入带有强烈倾向性的贬损词（Biased / aggressively），破坏双边讨论客观公允的归因语域。",
                            "ielts:task2_attribution",
                        ),
                        (
                            "Advocates of steeper sugar taxes contends that",
                            "主语核心词 Advocates 为复数名词，谓语动词误加 -s 造成主谓数不一致。",
                            "core:subject_verb_agreement",
                        ),
                        (
                            "According to advocates of steeper sugar taxes contend that",
                            "介词短语 According to... 与谓语动词 contend that 句式杂糅碰撞（According to 后不能接 that 宾语从句谓语）。",
                            "core:grammar_g01",
                        ),
                    ],
                    "Advocates of steeper sugar taxes contend that fiscal levies on ultra-processed snacks can steer price-sensitive households towards healthier fresh produce, whereas opponents fear regressive burdens on struggling shoppers.",
                    "后半句是 whereas opponents fear... 的客观乙方归因，前半句必须对称使用 Advocates of... contend that... 而非第一人称个人断言。",
                    grammar_hint="观察后半句 whereas opponents fear... 的第三方客观视角，修正句首误混入个人表态的第一人称引导语。",
                    error_tag="ielts:task2_attribution",
                ),
            },
            {
                "drillId": "iw09_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "explicit_verdict",
                "errorTags": ["ielts:task2_opinion_omission"],
                "drill": make_spot_and_fix_choice(
                    "拯救漏答第三问的“踢皮球式结尾”（训练 2）",
                    "总而言之，尽管严格保护古建筑需要不菲的修缮经费，但我深信保留历史街区并对其内部进行现代化改造才是最具远见的城市规划方案。",
                    [
                        "In conclusion,",
                        "although heritage maintenance demands considerable funding,",
                        "different citizens hold different views and nobody can decide",
                        "regarding historic facades and modernised interior spaces.",
                    ],
                    2,
                    "I maintain that adaptive conservation is the wisest urban strategy",
                    [
                        (
                            "whether to preserve old buildings depends entirely on local tastes",
                            "以“完全取决于各地喜好”把裁决权推回给读者，依旧未能履行 give your own opinion 的第三问指令。",
                            "ielts:task2_opinion_omission",
                        ),
                        (
                            "some residents prefer old houses while other people love glass towers",
                            "在结尾段机械重复题干正反双方存在分歧的废话，依然缺少作者本人的显性裁决。",
                            "ielts:task2_opinion_omission",
                        ),
                        (
                            "I maintain adaptive conservation offer wisest urban strategy today",
                            "从句单数不可数主语 adaptive conservation 配复数原形 offer 主谓不一致，且最高级 wisest 漏定冠词 the。",
                            "core:subject_verb_agreement",
                        ),
                    ],
                    "In conclusion, although heritage maintenance demands considerable funding, I maintain that adaptive conservation is the wisest urban strategy regarding historic facades and modernised interior spaces.",
                    "剔除“没人能决定谁对”的弃权废话，用 I maintain that adaptive conservation is the wisest urban strategy 清晰交付个人立场。",
                    grammar_hint="检查双边讨论结尾句主句是否犯了“拒绝表态踢皮球”大忌，将其替换为第一人称明确裁决。",
                    error_tag="ielts:task2_opinion_omission",
                    slot_index=3,
                ),
            },
            {
                "drillId": "iw09_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "balanced_steelman",
                "errorTags": ["ielts:task2_attribution"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "双边讨论“钢人化（Steelmanning）”均衡展开判别",
                    "questions": [
                        make_mcq_question(
                            "iw09_s3_d4_q1",
                            "题目：『有人认为跨国旅游促进文化理解，有人认为它反而加深偏见与破坏当地传统。Discuss both views and give your own opinion.』哪句对反方（旅游破坏传统派）的展开最符合高分“钢人化”原则？",
                            "Critics of mass tourism note that commercial shows often turn sacred local rituals into shallow entertainment.",
                            [
                                (
                                    "Only closed-minded people who hate travelling abroad would ever complain that foreign holidaymakers harm local traditions.",
                                    "对持不同意见者扣“思想封闭”的帽子做人身贬低，违反双边讨论公允还原对方核心论据的原则。",
                                    "ielts:task2_attribution",
                                ),
                                (
                                    "International tourism has zero negative impact at all, so citizens holding the second view are completely wrong in every aspect.",
                                    "武断宣称反方百分之百错误且拒绝拆解其担忧机理，会导致对第二方观点的展开严重缺失。",
                                    "ielts:task2_attribution",
                                ),
                                (
                                    "Many holidaymakers enjoy taking photographs of famous historic landmarks and buying local handicrafts during short weekend trips.",
                                    "仅平铺描述游客拍照购买手工艺品的日常观光现象，未能提炼并还原反方关于“民俗文化过度商业化”的核心忧虑。",
                                    "ielts:task2_attribution",
                                ),
                            ],
                            "不贬低持异议者，而是帮乙方提炼出最深刻的文化商品化机制（将神圣民俗矮化为浅表表演），尽显学术成熟度。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw09_s3_d5",
                "tierLabel": "transform",
                "branchTag": "explicit_verdict",
                "errorTags": ["ielts:task2_opinion_omission"],
                "drill": make_causal_chain(
                    "双边讨论『经济发展 vs 生态红线』客观归因与个人裁决链",
                    [
                        "主张优先发展重工业的一方认为制造业岗位能迅速帮助欠发达地区摆脱贫困",
                        "然而环保学者警示先污染后治理往往会留下难以逆转的土壤与水源毒害成本",
                        "在我看来，唯有以清洁能源补贴引导绿色产业升级才能真正调和民生就业与生态安全",
                    ],
                    "Advocates of rapid industrialisation [0] that factory jobs swiftly reduce rural poverty, whereas ecologists warn of irreversible cleanup costs; in my view, green subsidies can [1] job creation with environmental stewardship.",
                    ["contend", "reconcile"],
                    ["ignore", "aggravate", "confuse"],
                ),
            },
            {
                "drillId": "iw09_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "neutral_attribution",
                "errorTags": ["core:grammar_g01", "ielts:task2_attribution"],
                "drill": make_spot_and_fix_choice(
                    "修复 According to + 谓语杂糅归因病句（训练 3）",
                    "持怀疑态度的教育学者指出，过早按考试分数将小学生分流会固化家庭阶层差距并打击慢热型儿童的自信心。",
                    [
                        "According to sceptical educators",
                        "argue that streaming primary pupils by test scores",
                        "entrenches socioeconomic disparities",
                        "and undermines confidence among late-developing learners.",
                    ],
                    0,
                    "Sceptical educators",
                    [
                        (
                            "In the opinion of sceptical educators",
                            "介词短语 In the opinion of... 不能充当后方限定谓语动词 argue 的主语，依然缺主语。",
                            "core:grammar_g01",
                        ),
                        (
                            "As sceptical educators who",
                            "加上关系代词 who 后整个前半句变成悬空定语从句，主句谓语彻底丢失。",
                            "core:sentence_fragment",
                        ),
                        (
                            "Because sceptical educators",
                            "误加从属连词 Because 把整个独立归因句变成了没有主句的从句残片。",
                            "core:sentence_fragment",
                        ),
                    ],
                    "Sceptical educators argue that streaming primary pupils by test scores entrenches socioeconomic disparities and undermines confidence among late-developing learners.",
                    "中式英语极高频杂糅病灶：According to X 与 X argue that... 只能二选一！后方既有谓语 argue that，句首直接用名词短语 Sceptical educators 作主语。",
                    grammar_hint="后方已经有谓语动词 argue that，检查句首是否多套了一层介词短语导致整句缺失合法主语！",
                    error_tag="core:grammar_g01",
                ),
            },
            {
                "drillId": "iw09_s3_d7",
                "tierLabel": "transform",
                "branchTag": "neutral_attribution",
                "errorTags": ["ielts:task2_attribution"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "双边讨论段际转向对称衔接副词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Supporters of open-plan offices praise spontaneous team collaboration. ____, critics maintain that constant background chatter severely disrupts deep analytical work.",
                    "answers": [["Conversely", "However", "Nevertheless"]],
                    "explanation": "主体段二由甲方观点转向对立乙方归因（critics maintain that...）时，最地道的单字对比衔接副词为 Conversely（反之/相反地）。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw09_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "explicit_verdict",
                "errorTags": ["ielts:task2_opinion_omission"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "双边讨论首段预告个人立场微改写",
                    "zhIntent": "尽管双方阵营的顾虑均有现实依据，但我坚信市政预算应优先保障普惠公共交通，而非拓宽市中心私家车道。",
                    "segments": [
                        "While both perspectives reflect genuine urban concerns,",
                        "every citizen has a different opinion",
                        "that municipal budgets should prioritise mass public transit",
                        "over widening downtown car lanes.",
                    ],
                    "flawedSegmentIndex": 1,
                    "grammarHint": "后接 that 宾语从句明确给出了作者对市政预算优先级的判断，将第二段替换为清晰的第一人称立场主句。",
                    "fixMode": "input",
                    "acceptedFixes": [
                        "I am convinced",
                        "I firmly believe",
                        "I maintain",
                        "I contend",
                    ],
                    "correctedFullSentence": "While both perspectives reflect genuine urban concerns, I am convinced that municipal budgets should prioritise mass public transit over widening downtown car lanes.",
                    "explanationZh": "在双边讨论首段末尾用 I am convinced / I maintain / I contend 衔接 that 从句提前亮明个人倾向，实现全文立场首尾贯通。",
                    "errorTag": "ielts:task2_opinion_omission",
                },
            },
            {
                "drillId": "iw09_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "balanced_steelman",
                "errorTags": ["ielts:task2_attribution", "ielts:task2_opinion_omission"],
                "drill": make_dictogloss(
                    "Task 2 双边讨论乙方归因与作者显性落锤段复原",
                    "v10:iw09:dictogloss:museums",
                    "v10:iw09:dictogloss:museums#p3",
                    "body2",
                    "另一方面，主张公共文化机构免费开放的人士认为，门票收费会将低收入家庭拒之门外并削弱国民文化素养。当博物馆依靠公共税收运营时，不同社会阶层的儿童都能平等接触历史文物与科学展览。在我看来，政府应当保障常设核心展厅免费开放，同时对高成本国际特展收取适度门票以维系财政可持续性。",
                    "Conversely, proponents of free public admission maintain that entry charges exclude low-income families and narrow civic education. When national museums operate through general taxation, children from all socioeconomic backgrounds gain equitable access to historical artefacts and scientific exhibitions. From my perspective, governments should keep permanent galleries free while charging modest fees for costly touring exhibitions to ensure fiscal sustainability.",
                    [
                        ("Conversely", "cohesion", "相反地/另一方面"),
                        ("proponents of", "collocation", "……的支持者/倡导者"),
                        ("maintain that", "collocation", "主张/坚持认为"),
                        ("general taxation", "collocation", "公共一般税收"),
                        ("socioeconomic backgrounds", "collocation", "社会经济背景/阶层"),
                        ("equitable access", "collocation", "公平接触的机会"),
                        ("From my perspective", "cohesion", "在我看来"),
                        ("fiscal sustainability", "collocation", "财政可持续性"),
                    ],
                    read_seconds=65,
                ),
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw09_1",
                "cardType": "rule",
                "ruleTitleZh": "Discuss Both Views 第三人称归因隔离铁律（杜绝According to杂糅与裸奔撞车）",
                "coreFormula": "Advocates / Proponents of [A] contend / maintain that... | Conversely, critics / sceptics argue that...",
                "pitfallSummaryZh": "两大死穴：① 不加归因直接裸写正反两个绝对句导致作者自相矛盾；② 写出 'According to experts argue that...' 介词短语抢占主语语法硬伤。",
                "remediationRoute": {
                    "unitId": "IW09",
                    "atomId": "atom:ielts:writing_iw09",
                    "stageIndex": 2,
                    "sliceId": "iw09_sl1_attribution",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW09&stage=2",
                    "labelZh": "回看 IW09 双边讨论第三人称归因与大学职能手术卡",
                },
                "variants": [
                    make_variant(
                        "iw09_dep1_v1",
                        "下列哪一句对争议方观点的第三人称学术归因『语法 100% 规范』且『语域客观中立』？",
                        "Proponents of road tolls maintain that peak charges prompt motorists to use rail transit.",
                        [
                            (
                                "According to proponents of congestion charging maintain that peak-hour tolls reduce urban traffic jams.",
                                "典型中式杂糅硬伤：According to 介词短语不能充当后方限定谓语动词 maintain 的主语。",
                                "core:grammar_g01",
                            ),
                            (
                                "Short-sighted city officials naively claim that road tolls alone will eliminate urban traffic congestion.",
                                "混入主观贬损修饰语（Short-sighted / naively），违背双边讨论客观还原一方观点的学术中立准则。",
                                "ielts:task2_attribution",
                            ),
                            (
                                "Peak-hour road tolls will certainly reduce downtown car traffic and shorten daily bus journey times.",
                                "缺乏第三人称观点归因框架，直接写成作者本人的无条件事实断言，易与下文反方论点产生视角冲突。",
                                "ielts:task2_attribution",
                            ),
                        ],
                        "直接以名词短语 Proponents of road tolls 作主语配谓语 maintain that...，既零语法杂糅又保持严整学术中立度。",
                        example_sentence="Proponents of congestion charging maintain that peak-hour road tolls incentivise commuters to use rail transit.",
                        example_zh="拥堵费的支持者认为，高峰时段道路收费能激励通勤者改乘轨道交通。",
                    ),
                    make_variant(
                        "iw09_dep1_v2",
                        "在双边讨论文中，如果你本人倾向支持乙方（Body 2），那么在主体段一（Body 1）讨论甲方时应当采取什么策略？",
                        "用第三人称客观归因公允提炼甲方最合理的机制与适用场景，为后文对比整合奠定基础",
                        [
                            (
                                "在段首仅用一句话简单否定甲方观点缺乏远见，随即把主体段一其余篇幅全部用来提前论证乙方优势",
                                "严重压缩并矮化甲方会导致对其中一方展开不充分（one view inadequately developed），触发 TR 扣分。",
                                "ielts:task2_attribution",
                            ),
                            (
                                "用第一人称 I strongly believe 把甲方观点夸成绝对真理，等到第二段再用 I also believe 夸乙方相反的真理",
                                "两段都用第一人称背书截然相反的主张，直接构成全文立场精神分裂式自相矛盾。",
                                "ielts:task2_position",
                            ),
                            (
                                "仅列举自己身边几位亲友的个人职业选择经历作为整段支撑，缺乏制度或社会层面的普遍机制推演",
                                "私人家庭经历属于非学术低分例证，无法构建公允的制度或社会机制论证。",
                                "ielts:task2_fake_anecdote",
                            ),
                        ],
                        "高分双边讨论要求对你不站队的那一方也给予公允、成熟的机制还原，通过第三人称归因保持安全距离。",
                        example_sentence="Advocates of vocational degrees point out that industry placements equip graduates with practical technical skills.",
                        example_zh="职业导向学位的倡导者指出，行业实习能使毕业生具备实用的技术能力。",
                    ),
                    make_variant(
                        "iw09_dep1_v3",
                        "除了 Proponents of X argue that... 之外，在主体段一第二句继续顺着甲方视角拆解机制时，哪一个过渡标记最能维持归因边界？",
                        "From this standpoint, clear career pathways shield young graduates from long unemployment.",
                        [
                            (
                                "In my own personal opinion, I strongly agree that universities should focus primarily on practical job training.",
                                "在甲方客观归因段中途突然切换成第一人称个人表态，瞬间打乱双边讨论的归因边界。",
                                "ielts:task2_attribution",
                            ),
                            (
                                "According to they firmly believe, young graduates can find high-paying jobs in big companies much more easily.",
                                "介词 to 后不能接主谓分句 they firmly believe，属于严重基础语法结构错误。",
                                "core:grammar_g01",
                            ),
                            (
                                "Many final-year students also worry about fierce competition when applying for entry-level graduate positions.",
                                "缺少承接该阵营视角的归因过渡标记，使读者难以分辨这句话是继续转述甲方论据还是作者本人插话。",
                                "ielts:task2_attribution",
                            ),
                        ],
                        "From this standpoint / Seen through this lens 能在不重复 argues 的前提下优雅延续“从该阵营视角看”的归因边界。",
                        example_sentence="From this standpoint, predictable career pathways protect young graduates from prolonged unemployment.",
                        example_zh="从这一视角来看，可预期的职业路径能保护年轻毕业生免受长期失业的困扰。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw09_2",
                "cardType": "rule",
                "ruleTitleZh": "Discuss Both Views 第三问显性落锤铁律（严禁“看个人/五五开”弃权结尾）",
                "coreFormula": "首段末句预告（While both arguments hold merit, I contend that...）+ 结尾/段末第一人称明确裁决（From my perspective, ...）",
                "pitfallSummaryZh": "题干明确写了 and give your own opinion！凡是结尾写 'Different people have different views / It depends on individuals' 逃避裁决者，均按未完成第三项任务扣罚 TR！",
                "remediationRoute": {
                    "unitId": "IW09",
                    "atomId": "atom:ielts:writing_iw09",
                    "stageIndex": 2,
                    "sliceId": "iw09_sl3_verdict",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW09&stage=2",
                    "labelZh": "回看 IW09 第三问显性裁决落锤切片",
                },
                "variants": [
                    make_variant(
                        "iw09_dep2_v1",
                        "双边讨论题：『有人认为政府应资助艺术剧院，有人认为税收应全投向医院与学校。Discuss both views and give your own opinion.』哪句结尾准确履行了第三问裁决职责？",
                        "In conclusion, while healthcare commands top priority, I contend that modest arts funding remains vital to civic life.",
                        [
                            (
                                "In conclusion, some taxpayers support hospitals whereas artists love theatres, so different citizens will always have different views.",
                                "只复述了社会上存在分歧的客观现象，作者本人的 own opinion 完全缺席。",
                                "ielts:task2_opinion_omission",
                            ),
                            (
                                "To sum up, both public hospitals and art theatres offer clear benefits, so each government should decide according to local needs.",
                                "以“各有好处、由各国政府视情况自行决定”踢皮球收尾，回避了作者本人对财政优先级的明确裁决。",
                                "ielts:task2_opinion_omission",
                            ),
                            (
                                "Overall, this essay has discussed both public hospitals and art galleries in detail from many interesting angles above.",
                                "空洞的元话语总结（this essay has discussed...），没有任何实质性的个人观点落锤。",
                                "ielts:task2_cliche_template",
                            ),
                        ],
                        "用 I contend that... 给出主次分明的财政分配准绳（医疗优先保障大头 + 适度保留公共艺术拨款），思辨严密且态度鲜明。",
                        example_sentence="While healthcare commands primary fiscal priority, I contend that modest state patronage for public arts remains vital.",
                        example_zh="尽管医疗卫生理应占据财政最优先地位，但我认为国家对公共艺术保持适度资助依然至关重要。",
                    ),
                    make_variant(
                        "iw09_dep2_v2",
                        "关于双边讨论（Discuss both views and give your own opinion）中第一人称的使用，下列哪项认知完全正确？",
                        "主体段转述双方时用第三人称归因，首段表态与结尾裁决则用 I contend 或 In my view 亮明个人立场",
                        [
                            (
                                "学术英语严禁出现任何 I 或 my，因此即使题目明确问 give your own opinion 也必须隐藏个人态度让考官自己猜",
                                "经典误区！题目直接点名 your own opinion 时，隐藏第一人称让考官猜态度极易被判为 position unclear。",
                                "ielts:task2_opinion_omission",
                            ),
                            (
                                "全文每一句话的开头都应该写 In my personal opinion，包括介绍反方观点时也要写成 In my opinion they think",
                                "In my opinion they think 属于语义逻辑混乱，转述他人观点不需要加“我认为他们认为”。",
                                "ielts:task2_attribution",
                            ),
                            (
                                "只要在首段写一句 This essay will discuss both views and give my opinion，正文中哪怕不写具体立场也能拿七分",
                                "只预告“我将给出观点”却不在全篇给出具体倾向结论，属于空头支票模板句，TR 直接受罚。",
                                "ielts:task2_cliche_template",
                            ),
                        ],
                        "雅思官方范文与评分准则均确认：在回应 give your own opinion 时，显性使用 In my view / I maintain 是最清晰高效的学术表态手段。",
                        example_sentence="From my perspective, preventative public health education yields far higher returns than reactive hospital expansion alone.",
                        example_zh="在我看来，预防性公共健康教育所产生的回报远高于单纯被动扩建医院。",
                    ),
                    make_variant(
                        "iw09_dep2_v3",
                        "在双边讨论首段末尾，为什么强烈建议把你的实质倾向（而非空话 This essay will discuss both views）直接亮出来？",
                        "Band 7+ TR 要求全文自始至终立场清晰，首段提前亮明倾向可避免考官读至结尾前一直摸不清你的态度",
                        [
                            (
                                "因为只要首段亮出了个人立场，主体段就可以偷懒只写自己支持的那一方，彻底跳过另一方观点不写以节省考场时间",
                                "跳过另一方不写会直接违反 Discuss both these views 指令，导致任务完成度严重残缺。",
                                "ielts:task2_attribution",
                            ),
                            (
                                "因为只要在首段把个人立场写得足够绝对，结尾段就可以直接省略不写从而节省最后五分钟的考场时间",
                                "大作文缺失结尾收束段会破坏篇章结构完整性（CC 扣分），首段预告与结尾呼应落锤缺一不可。",
                                "ielts:task2_pacing",
                            ),
                            (
                                "因为 This essay will discuss both views 在英语语法上属于严重错句，包含不可原谅的主谓数不一致硬伤",
                                "该句语法本身没错，问题在于它是零信息量的机械模板预告句，未能体现 throughout 的实质立场。",
                                "ielts:task2_cliche_template",
                            ),
                        ],
                        "满足 clear position throughout 的关键就在于首段即给出明确倾向预告，主体段公允归因双边，结尾呼应落锤。",
                        example_sentence="While both arguments carry weight, I am convinced that early childhood literacy deserves priority funding.",
                        example_zh="尽管双方论点各有分量，但我深信儿童早期读写教育理应获得优先拨款。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IW10: Task 2 利弊权衡类（Advantages Outweigh Disadvantages）：复数覆盖与显式称重机制
# =============================================================================

_IW10_BEFORE = (
    "Firstly, mass tourism has a disadvantage because careless tourists drop plastic litter on coastal "
    "beaches. Secondly, international tourism also has an advantage because local hotels and shops earn "
    "money from foreign visitors. In conclusion, international tourism brings both pros and cons, and I "
    "think the advantages are bigger than the disadvantages."
)

_IW10_AFTER = (
    "Admittedly, unregulated mass tourism can burden coastal beaches with plastic litter and drive up "
    "seasonal flat rents for local residents. However, spending by foreign visitors boosts local hotels "
    "and wider rural jobs beyond farming while raising steady funds to conserve historic sites. In "
    "conclusion, because daily visitor caps and green levies can contain local tourism pressures, these "
    "manageable drawbacks are far outweighed by lasting economic and cultural gains."
)

IW10: Dict[str, Any] = {
    "unitId": "IW10",
    "atomId": "atom:ielts:writing_iw10",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 10,
    "code": "IW10",
    "titleZh": "Task 2 利弊权衡类（Advantages Outweigh Disadvantages）：复数覆盖与显式称重机制",
    "subtitleZh": "严守复数 advantages/disadvantages 硬指标，用“短期可控 vs 长期结构性”天平写出显式称重逻辑",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.10"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么写了“一段好处 + 一段坏处 + 结尾宣布利大于弊”，TR 还是被卡在 5.5 分？",
        "scenarioContextZh": "Outweigh 题型的两大隐形杀手：① 忽略题干复数名词 `advantages` 和 `disadvantages`，整篇只写 1 个好处和 1 个坏处（未满足复数任务要求）；② 两段像超市购物清单一样平铺直叙（一段罗列利、一段罗列弊），中间没有任何**称重比较机制（Why A > B）**，结尾凭空喊一句 advantages outweigh disadvantages，考官判定“有结论无权衡论证”！",
        "contrastivePair": {
            "wrongSentence": "Working abroad has an advantage of high pay, and it has a disadvantage of feeling homesick, so advantages are bigger.",
            "wrongNoteZh": "单数 1 利 1 弊违反复数要求，且完全没论证为什么“高薪”在分量上压过“思乡”，结尾纯属武断宣布！",
            "rightSentence": "Although working overseas entails initial homesickness and cultural adjustment friction, both drawbacks ease via video communication and pale beside the enduring career capital and cross-market fluency gained abroad.",
            "rightNoteZh": "复数弊端（思乡+文化摩擦）被定性为“初期且可借视频沟通缓解”，与“持久职业资本+跨市场视野”形成鲜明轻重对比！",
        },
        "cognitiveInsightZh": "Outweigh 满分天平公式：① 数量守恒（至少 `2 弊 + 2 利` 满足复数）；② 排布铁律（若主张利大于弊，先在 Body 1 写 `2 弊` 并定性为“短期/局部/可监管化解”，再在 Body 2 写 `2 利` 并定性为“长期/全局/结构性不可替代”）；③ 显式过秤（用 manageable drawbacks are far outweighed by enduring structural gains 完成对比锁扣）。",
        "entryQuickCheck": make_quick_check(
            "iw10_s1_qc",
            "审题铁律：面对『Do the advantages of hosting international sporting events outweigh the disadvantages?』，下列哪种结构最符合 Band 7.5 评分准则？",
            "段一剖析两项弊端并论证可借赛后场馆改造化解；段二展开两项持久基建与文旅收益，显式称重利大于弊",
            [
                (
                    "既然主立场认为利大于弊，整篇文章四段只写三个巨大的经济收益，对任何潜在财政风险只字不提以防削弱气势",
                    "对题干明确点名的 disadvantages 视而不见属于漏答一半任务，TR 最高只能封顶 5 分。",
                    "ielts:task2_plural_omission",
                ),
                (
                    "主体段一只写卖门票赚钱一个好处，主体段二只写堵车三天一个坏处，结尾宣布好处和坏处分量差不多一样大",
                    "既违背了复数 advantages/disadvantages 的数量要求，又以五五开逃避了 outweigh 的轻重裁决。",
                    "ielts:task2_weighing",
                ),
                (
                    "通篇不比较利弊轻重，而是花两大段向国际体育组织提出四条如何防止参赛运动员违规服用兴奋剂的管理建议",
                    "完全偏离“举办赛事对东道主利弊权衡”的原题，串台写成了无关的反兴奋剂对策报告。",
                    "ielts:task2_hybrid_twopart",
                ),
            ],
            "既严格覆盖复数 advantages 与 disadvantages（各至少 2 点），又用“弊端可通过赛后场馆复用化解 vs 基建旅游收益持久”建立显式称重逻辑。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw10_sl1_plural",
                "branchTag": "plural_coverage",
                "badge": "利弊机制 1",
                "headlineZh": "复数硬指标（Plural Mandate）：2 弊 + 2 利紧凑双核结构，绝不单腿跳",
                "explanationZh": "官方评分细则对 addresses all parts of the task 抠得极严：题干问复数 advantages / disadvantages 时，若某一边只写 1 个点，会被视为只部分回应（partially addressed）。无需拆成四段，在 Body 1 内用 First... Furthermore / Compounding this... 紧凑容纳 2 个弊端，在 Body 2 内同样容纳 2 个核心优势，字数控制在每段 95–110 词即可！",
                "formulaText": "Body 1 (Weaker Side): Drawback A + Drawback B (compactly linked). Body 2 (Stronger Side): Benefit A + Benefit B (fully extended).",
                "contrastivePair": {
                    "wrongSentence": "The only disadvantage of electric vehicles is that charging takes thirty minutes at motorway stations.",
                    "wrongNoteZh": "自投罗网写 The only disadvantage，主动向考官暴露自己只写了单数 1 个弊端！",
                    "rightSentence": "Admittedly, electric vehicles still face two transitional hurdles: battery manufacturing demands energy-intensive mineral extraction, and rural charging networks remain sparse.",
                    "rightNoteZh": "一句话干脆利落点出“电池矿产能耗 + 乡村充电网稀疏”两项复数短板，结构清晰紧凑！",
                },
                "microCheck": make_quick_check(
                    "iw10_s2_qc1",
                    "题目问『Do the advantages of gap-year travel before university outweigh the disadvantages?』若在让步段覆盖复数 disadvantages，哪组搭配最紧凑且无重叠？",
                    "一是中断高中延续的数理学习节奏，二是缺乏预算规划易增加家庭旅费负担",
                    [
                        (
                            "一是跨国旅行要花很多机票钱，二是住青年旅社也要付房租钱，三是平时买火车票同样非常昂贵",
                            "机票、住宿和车票全部属于“旅行花钱”同一个财务维度，属于假复数同义重复而非两项独立弊端。",
                            "ielts:task2_plural_omission",
                        ),
                        (
                            "直接断言间隔年没有任何一丁点缺点，所有担忧间隔年风险的家长全都是思想落后的老古董",
                            "全盘否认缺点导致复数 disadvantages 零覆盖，且情绪化贬损家长违背学术客观语域。",
                            "ielts:task2_plural_omission",
                        ),
                        (
                            "仅围绕自己一次暑期独自出游时因不熟悉路线而延误火车的个人经历展开整段叙述，不再列举其他短板",
                            "既退回第一人称偶发旅行琐事，又只涉及交通延误单一点，无法支撑复数弊端的学术论证。",
                            "ielts:task2_fake_anecdote",
                        ),
                    ],
                    "“学业衔接生疏（academic momentum loss）”与“家庭财务开支（financial strain）”分属学业与经济两个独立维度，真正满足复数弊端要求。",
                ),
            },
            {
                "sliceId": "iw10_sl2_weighing",
                "branchTag": "explicit_weighing",
                "badge": "利弊机制 2",
                "headlineZh": "显式称重天平（Explicit Weighing）：可缓解的短期阵痛 vs 不可替代的结构红利",
                "explanationZh": "怎样在文字上证明『利 > 弊』（或『弊 > 利』）？绝不是靠形容词喊 huge benefits vs small problems，而是靠**三维定性标尺**：① 时间跨度（transitional / temporary vs enduring / permanent）；② 可控性（mitigable through regulation vs intrinsic / irreversible）；③ 受益面（narrow friction vs society-wide dividend）！",
                "formulaText": "Because [Side A's flaws] are transitional and mitigable via [policy], they pale beside [Side B's] enduring structural dividends.",
                "contrastivePair": {
                    "wrongSentence": "Automation causes unemployment, and automation increases factory productivity, so advantages outweigh disadvantages.",
                    "wrongNoteZh": "只摆出“失业”与“提效”两盘菜却不上秤称重——为什么提效就比失业重？逻辑完全断层！",
                    "rightSentence": "While industrial automation displaces routine assembly roles temporarily, funded retraining schemes can cushion this transition, whereas productivity gains permanently lower living costs across society.",
                    "rightNoteZh": "把失业定性为“阶段性且可借再培训缓冲”，把提效定性为“永久降低全社会生活成本”，孰轻孰重一目了然！",
                },
                "microCheck": make_quick_check(
                    "iw10_s2_qc2",
                    "若要论证『城市高层住宅楼取代传统低矮平房是弊大于利（Disadvantages outweigh advantages）』，应当如何运用显式称重天平？",
                    "承认高楼可缓解用地紧张，但指出卫星城同样能扩容住房，而推平传统街区造成的文化灭失却永久不可逆",
                    [
                        (
                            "第一主体段大力赞美高层公寓视野开阔且配套现代，第二主体段同样夸赞传统平房邻里亲近，结尾段却凭空宣布高楼弊大于利",
                            "两段平行吹捧各自优点却无任何轻重对比，结尾突然宣布弊大于利属于毫无逻辑支撑的武断跳步。",
                            "ielts:task2_weighing",
                        ),
                        (
                            "完全不提建造高层住宅能容纳更多城市人口的任何一点积极作用，通篇三百词只抱怨大厦电梯停电时爬三十层楼有多累",
                            "彻底漏写题干要求的复数 advantages，且仅抓“停电爬楼”单一偶发琐事缺乏结构性说服力。",
                            "ielts:task2_plural_omission",
                        ),
                        (
                            "机械列举高层住宅有三个好处而传统平房只有两个好处，最后因为数字三大于二所以得出高层住宅利大于弊的算术结论",
                            "不仅立场与目标相反，而且把质量权重衡量庸俗化为点子个数加减法，毫无时间与不可逆性维度比较。",
                            "ielts:task2_weighing",
                        ),
                    ],
                    "反过来论证『弊大于利』同样遵循同一把标尺：证明“利”有其他替代方案可实现，而“弊（历史文化与邻里生态灭失）”具有不可逆转的永久破坏性！",
                ),
            },
            {
                "sliceId": "iw10_sl3_pivot",
                "branchTag": "weighing_pivot",
                "badge": "利弊机制 3",
                "headlineZh": "Body 1 → Body 2 过秤枢纽句：把“反方置前”顺滑推向“主方压轴定乾坤”",
                "explanationZh": "写 Outweigh 题型最忌顺序颠倒：如果你主张**利大于弊**，务必**先写弊（Body 1 弱化拆解），后写利（Body 2 强化压轴 + 自然接结尾）**！在 Body 2 第一句使用过秤枢纽句（Notwithstanding these manageable drawbacks, the systemic advantages carry far greater weight...），在两段之间直接搭起天平横梁！",
                "formulaText": "Notwithstanding these manageable drawbacks, the structural benefits of [topic] carry far greater long-term weight.",
                "contrastivePair": {
                    "wrongSentence": "On the other hand, let us now look at some good points of international student exchange.",
                    "wrongNoteZh": "口语讲义腔（let us now look at some good points），沦为平起平坐的清单罗列，毫无“压过上一段”的称重张力。",
                    "rightSentence": "Notwithstanding these initial adjustment hurdles, the academic and diplomatic dividends of international student exchange carry far greater long-term weight.",
                    "rightNoteZh": "用 Notwithstanding these initial adjustment hurdles 一笔收束并降格上段弊端，重音稳稳砸在 far greater long-term weight 上！",
                },
                "microCheck": make_quick_check(
                    "iw10_s2_qc3",
                    "当你主张『远程医疗（telemedicine）利大于弊』且已在主体段一写完“老年患者操作门槛与无法触诊”两项局限后，主体段二首句哪句过秤衔接最地道？",
                    "Nevertheless, these limits are outweighed by telemedicine's ability to bring specialist care to rural clinics.",
                    [
                        (
                            "Secondly, online telemedicine also has several nice advantages that we can talk about in the next hundred words.",
                            "口语讲义腔（we can talk about in the next hundred words）且仅做平铺清单罗列，毫无轻重过秤张力。",
                            "ielts:task2_weighing",
                        ),
                        (
                            "In conclusion, these digital difficulties show that remote video consultations remain unsuitable for rural healthcare systems.",
                            "在主体段二开头误用全文结尾词 In conclusion，且顺着上段弊端滑向否定远程医疗价值的反向结论。",
                            "ielts:task2_position",
                        ),
                        (
                            "Firstly, medical students study anatomy for many years at university because curing sick patients is a noble career.",
                            "完全脱离上段局限与远程医疗主题，滑向无关的“学医很崇高”背景废话，造成段际衔接断裂。",
                            "ielts:task2_cohesion_mechanical",
                        ),
                    ],
                    "用 these limits 指代收束上段两项弊端，配 are outweighed by... 直接把天平压向普惠偏远地区专科诊疗的核心优势。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw10_bac_outweigh",
            "title": "跨境大众旅游利弊权衡：从“1利1弊清单罗列”到“复数覆盖+显式过秤”",
            "promptContextZh": "真题靶向：International tourism brings economic revenue to many regions, yet it can also strain local environments and communities. Do the advantages outweigh the disadvantages?",
            "beforeLabel": "Band 5.5 单数罗列 + 武断宣布原稿",
            "draftBefore": _IW10_BEFORE,
            "afterLabel": "Band 7.5 复数覆盖 + 可控性对比过秤稿",
            "draftAfter": _IW10_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw10_sp1",
                    _IW10_BEFORE,
                    _IW10_AFTER,
                    "Firstly, mass tourism has a disadvantage because careless tourists drop plastic litter on coastal beaches.",
                    "Admittedly, unregulated mass tourism can burden coastal beaches with plastic litter and drive up seasonal flat rents for local residents.",
                    "TR 补齐复数弊端",
                    "句首机械报数 Firstly，且只写了“海滩乱扔塑料垃圾”单一弊端（a disadvantage），未满足题干复数 disadvantages 的审题要求。",
                    "改用让步副词 Admittedly，保留海滩塑料垃圾原意并增补“推高本地居民季节性房租”第二项独立弊端，严守复数硬指标。",
                ),
                make_surgery_point(
                    "iw10_sp2",
                    _IW10_BEFORE,
                    _IW10_AFTER,
                    "Secondly, international tourism also has an advantage because local hotels and shops earn money from foreign visitors.",
                    "However, spending by foreign visitors boosts local hotels and wider rural jobs beyond farming while raising steady funds to conserve historic sites.",
                    "TR + LR 补齐复数优势",
                    "继续机械报数 Secondly，且只写了“本地酒店商铺赚外国游客钱”单薄一点（an advantage），缺乏经济结构与文保维度的复数延展。",
                    "保留外国游客带动本地酒店营收主干，拓展为“拓展务农以外的乡村多元就业 + 为古迹保护筹集稳定经费”双重持久收益。",
                ),
                make_surgery_point(
                    "iw10_sp3",
                    _IW10_BEFORE,
                    _IW10_AFTER,
                    "In conclusion, international tourism brings both pros and cons, and I think the advantages are bigger than the disadvantages.",
                    "In conclusion, because daily visitor caps and green levies can contain local tourism pressures, these manageable drawbacks are far outweighed by lasting economic and cultural gains.",
                    "TR + CC 结尾对位显式过秤",
                    "结尾句对利弊做平铺直叙后直接空喊 advantages are bigger than the disadvantages，没有任何论证支撑为什么利重于弊。",
                    "严守 In conclusion 结尾总结功能对位，点明弊端可借“每日游客限流与绿色税费”加以控制，再用 manageable drawbacks are far outweighed by lasting... 完成显式过秤！",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "daily visitor caps and green levies",
                    "zh": "每日游客人数上限与绿色环保税费",
                    "exampleEn": "Fragile coastal parks protect shoreline habitats through daily visitor caps and green levies.",
                    "exampleZh": "生态脆弱的海岸公园通过每日游客人数上限与绿色环保税费来保护海岸栖息地。",
                },
                {
                    "phrase": "are far outweighed by lasting",
                    "zh": "远不及持久的……分量重（被长远收益大幅压过）",
                    "exampleEn": "Initial grid upgrade costs are far outweighed by lasting gains in clean energy security.",
                    "exampleZh": "初期的电网改造成本远不及清洁能源安全领域所获得的持久收益。",
                },
                {
                    "phrase": "wider rural jobs beyond farming",
                    "zh": "传统农耕以外更广泛的乡村就业岗位",
                    "exampleEn": "Regional heritage tourism creates wider rural jobs beyond farming across mountainous provinces.",
                    "exampleZh": "区域文化生态旅游在山区省份创造了传统农耕以外更广泛的乡村就业岗位。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw10_s3_d1",
                "tierLabel": "locate",
                "branchTag": "plural_coverage",
                "errorTags": ["ielts:task2_plural_omission"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "诊断 Outweigh 题型“单数漏点与假复数”病灶",
                    "questions": [
                        make_mcq_question(
                            "iw10_s3_d1_q1",
                            "真题：『More companies now allow employees to work from home permanently. Do the advantages outweigh the disadvantages?』下列哪个让步段大纲真正满足了复数 `disadvantages` 要求？",
                            "既指出缺少面对面交流会削弱新员工归属感，又剖析居家办公边界模糊易诱发隐性超时加班",
                            [
                                (
                                    "整段围绕员工在家办公省下了昂贵的地铁月票钱和买正装西服的开销展开，对任何负面代价只字不提",
                                    "错把优势写进了让步弊端段，导致题干要求的复数 disadvantages 彻底归零。",
                                    "ielts:task2_plural_omission",
                                ),
                                (
                                    "第一句说在家工作容易觉得孤独寂寞，第二句说身边没人聊天很孤单，第三句说独自吃午饭缺乏同事陪伴",
                                    "三句话全在重复“孤独缺乏陪伴”同一个心理痛点，属于假复数车轱辘话，未覆盖第二项独立弊端。",
                                    "ielts:task2_plural_omission",
                                ),
                                (
                                    "在段首明确写出 The sole drawback of working from home is slow household wireless internet during video calls",
                                    "用 The sole drawback 自曝全篇只想到单数一个弊端，直接撞上复数审题扣分枪口。",
                                    "ielts:task2_plural_omission",
                                ),
                            ],
                            "“新员工团队归属感弱化”与“公私边界模糊导致隐性过劳”是两个截然不同的组织与心理弊端；而孤单/寂寞/独自吃饭只是同一个点换词重复！",
                        )
                    ],
                },
            },
            {
                "drillId": "iw10_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "explicit_weighing",
                "errorTags": ["ielts:task2_weighing"],
                "drill": make_spot_and_fix_choice(
                    "把“购物清单罗列”升格为显式称重论证（训练 1）",
                    "由于初期电池回收难题可通过闭环厂商责任制加以化解，这一阶段性短板远不及普及电动车在削减城市尾气疾病上的持久公共卫生红利。",
                    [
                        "Because early battery-recycling hurdles",
                        "can be resolved through mandatory producer take-back schemes,",
                        "electric cars have both good pros and bad cons",
                        "in curbing urban exhaust-related respiratory illnesses.",
                    ],
                    2,
                    "these short-term hurdles pale beside lasting public-health gains",
                    [
                        (
                            "electric vehicles bring both positive effects and negative drawbacks today",
                            "退回无轻重区分的套话罗列，且与句尾介词短语 in curbing... 语义衔接生硬。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "we can clearly see some advantages and some disadvantages equally today",
                            "退回五五开平铺罗列，彻底浪费了前半句精心铺垫的“可通过回收制度化解”称重前提。",
                            "ielts:task2_weighing",
                        ),
                        (
                            "these short-term hurdles is outweighed by lasting public-health gains",
                            "复数主语 hurdles 与单数系动词 is 主谓严重不一致，违反基础主谓一致铁律。",
                            "core:subject_verb_agreement",
                        ),
                    ],
                    "Because early battery-recycling hurdles can be resolved through mandatory producer take-back schemes, these short-term hurdles pale beside lasting public-health gains in curbing urban exhaust-related respiratory illnesses.",
                    "前半句已经论证弊端可化解，主句顺势用 these short-term hurdles pale beside lasting public-health gains 完成漂亮过秤！",
                    grammar_hint="前半句 Because 从句专门论证了弊端的可化解性，检查主句是否漏掉了『短期弊端远轻于持久红利』的称重比较结构。",
                    error_tag="ielts:task2_weighing",
                ),
            },
            {
                "drillId": "iw10_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "weighing_pivot",
                "errorTags": ["ielts:task2_weighing", "core:verb_valency"],
                "drill": make_spot_and_fix_choice(
                    "修复段首过秤枢纽句的介词/连词错位（训练 2）",
                    "尽管存在上述可管控的转型成本，跨境可再生能源电网带来的长期能源安全收益仍占据压倒性分量。",
                    [
                        "Despite these manageable transition costs exist,",
                        "cross-border renewable power grids",
                        "deliver long-term energy security benefits",
                        "that carry far greater strategic weight.",
                    ],
                    0,
                    "Notwithstanding these manageable transition costs,",
                    [
                        (
                            "Although these manageable transition costs today,",
                            "Although 是从属连词，后面必须接带谓语动词的完整主谓分句，不能只接名词短语。",
                            "core:verb_valency",
                        ),
                        (
                            "Despite of these manageable transition costs now,",
                            "经典介词赘余错误：despite 本身就是介词，严禁受 in spite of 干扰在后面加 of！",
                            "core:verb_valency",
                        ),
                        (
                            "Secondly, let us list another two good advantages,",
                            "退回机械报数讲义腔，彻底丢失了承上启下的“可管控成本 vs 战略收益”称重对比纽带。",
                            "ielts:task2_weighing",
                        ),
                    ],
                    "Notwithstanding these manageable transition costs, cross-border renewable power grids deliver long-term energy security benefits that carry far greater strategic weight.",
                    "Despite / Notwithstanding 均为介词，后接名词短语 these manageable transition costs 时绝不能在末尾多写谓语动词 exist！",
                    grammar_hint="句首介词后面只能接名词短语作宾语，检查第一段末尾是否多写了限定谓语动词！",
                    error_tag="core:verb_valency",
                ),
            },
            {
                "drillId": "iw10_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "explicit_weighing",
                "errorTags": ["ielts:task2_weighing"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Outweigh 题型分段顺序与重心排布策略",
                    "questions": [
                        make_mcq_question(
                            "iw10_s3_d4_q1",
                            "如果你在『Do the advantages outweigh the disadvantages?』中的核心立场是**弊大于利（Disadvantages outweigh advantages）**，两个主体段按什么顺序排布最具逻辑说服力？",
                            "段一先写两项表层好处并指出其局限；段二压轴详写两项深层不可逆危害，顺势导入弊大于利结论",
                            [
                                (
                                    "主体段一全力痛斥各项弊端不可饶恕，主体段二却热情赞美各项巨大好处且不加任何削弱，结尾再突然宣布弊大于利",
                                    "把对手优势放在正文最后大加赞美却不作限缩，会导致正文收尾印象与结论段弊大于利严重背离。",
                                    "ielts:task2_weighing",
                                ),
                                (
                                    "既然主立场认为弊大于利，全文四个自然段全部只写负面危害，连一个字的好处都不提以免替反方阵营说话",
                                    "完全抹杀 advantages 的存在属于片面回避题干要素，无法完成利与弊之间的对比权衡任务。",
                                    "ielts:task2_plural_omission",
                                ),
                                (
                                    "主体段一混着写一个好处和一个坏处，主体段二把刚才写过的那一个好处和一个坏处换几个同义词再重复抄一遍",
                                    "两段同义复读不仅暴露论点枯竭，而且两边各仅一点也违反了题干复数名词的审题硬指标。",
                                    "ielts:task2_plural_omission",
                                ),
                            ],
                            "永远坚持『弱方（被压过的一方）置前作让步限缩，强方（占优的主立场方）压轴深挖并衔接结论』的黄金重心排布法则！",
                        )
                    ],
                },
            },
            {
                "drillId": "iw10_s3_d5",
                "tierLabel": "transform",
                "branchTag": "explicit_weighing",
                "errorTags": ["ielts:task2_weighing"],
                "drill": make_causal_chain(
                    "全球化电子商务『短期冲击可控 vs 长期普惠占优』显式称重链",
                    [
                        "尽管跨境电商平台在短期内给传统社区小店带来了客流转型压力",
                        "但数字化扶持培训能使这类冲击保持在可控范围内",
                        "且其分量远不及供应链透明化为广大普通消费者节省的生活成本红利",
                    ],
                    "Although global e-commerce platforms create transitional pressures for local shops, digital training keeps these frictions [0], and they are far [1] by lower living costs for millions of households.",
                    ["manageable", "outweighed"],
                    ["irreversible", "exaggerated", "ignored"],
                ),
            },
            {
                "drillId": "iw10_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "plural_coverage",
                "errorTags": ["ielts:task2_plural_omission"],
                "drill": make_spot_and_fix_choice(
                    "消除自曝单数的 The only drawback 破绽（训练 3）",
                    "诚然，推行无纸化政府办公面临两项现实挑战：一是老年群体初期操作生疏，二是市政数据库面临更高的网络攻击防护要求。",
                    [
                        "Admittedly,",
                        "the single and only disadvantage of paperless municipal services is",
                        "unfamiliarity among elderly citizens alongside heightened cybersecurity demands",
                        "for local government databases.",
                    ],
                    1,
                    "moving to paperless municipal services entails two hurdles:",
                    [
                        (
                            "there is just one tiny problem with paperless municipal services:",
                            "依然自缚手脚写成单数 one tiny problem，与后文由 alongside 并列的两项独立挑战前后矛盾。",
                            "ielts:task2_plural_omission",
                        ),
                        (
                            "paperless municipal services bring a major problem for local residents:",
                            "依旧限定为单数名词 a major problem，与后文并列的两项独立治理挑战单复数失配。",
                            "ielts:task2_plural_omission",
                        ),
                        (
                            "moving to paperless municipal services entail two hurdles:",
                            "动名词短语 moving to... 作主语视为第三人称单数，谓语 entail 漏加 -s 构成主谓不一致。",
                            "core:subject_verb_agreement",
                        ),
                    ],
                    "Admittedly, moving to paperless municipal services entails two hurdles: unfamiliarity among elderly citizens alongside heightened cybersecurity demands for local government databases.",
                    "用 entails two hurdles: 统领后文并列的两项具体挑战，正面回应题干复数 disadvantages 考核点。",
                    grammar_hint="后文用 alongside 并列了老年操作门槛与网络安全两项挑战，修正第二段自相矛盾的单数限定主谓结构。",
                    error_tag="ielts:task2_plural_omission",
                ),
            },
            {
                "drillId": "iw10_s3_d7",
                "tierLabel": "transform",
                "branchTag": "weighing_pivot",
                "errorTags": ["ielts:task2_weighing"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Outweigh 被动称重核心过去分词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Ultimately, these short-term administrative costs are comfortably ____ by the lasting improvements in hospital efficiency and patient safety.",
                    "answers": [["outweighed", "eclipsed", "offset"]],
                    "explanation": "are comfortably outweighed / eclipsed by...（被……大幅压过/超越）是利弊权衡类结尾与过渡段最核心的高分称重谓语。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw10_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "explicit_weighing",
                "errorTags": ["ielts:task2_weighing"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "title": "显式称重结论句主动汉译英",
                    "zhPrompt": "由于这些初期转型成本可以通过定向再培训加以缓解，它们远不及自动化带来的持久生产率红利分量重。（使用 outweighed by 被动称重结构）",
                    "scene": "科技自动化利弊权衡母题",
                    "keySkeleton": "Because these initial transition costs can be mitigated through targeted retraining, they are far outweighed by the enduring productivity dividends of automation.",
                    "hintKeywords": ["transition costs", "mitigated", "targeted retraining", "outweighed by", "enduring"],
                    "requiredPatterns": ["outweighed", "by"],
                    "acceptableAnswers": [
                        "Because these initial transition costs can be mitigated through targeted retraining, they are far outweighed by the enduring productivity dividends of automation.",
                        "Since these initial transition costs can be eased by targeted retraining, they are comfortably outweighed by the lasting productivity gains of automation.",
                    ],
                    "naturalRef": "Because these initial transition costs can be mitigated through targeted retraining, they are far outweighed by the enduring productivity dividends of automation.",
                    "formalRef": "Inasmuch as transitional adjustment costs remain manageable via targeted retraining, they are decisively outweighed by automation's enduring productivity dividends.",
                    "pitfallTip": "注意被动语态助动词搭配：复数代词 they（指代 costs）必须配 are far outweighed by...，切勿漏掉系动词 are 或误拼为 outweighted（正确过去分词是 outweighed，无 t！）。",
                    "errorTag": "ielts:task2_weighing",
                },
            },
            {
                "drillId": "iw10_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "plural_coverage",
                "errorTags": ["ielts:task2_plural_omission", "ielts:task2_weighing"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "Advantages Outweigh Disadvantages 压轴过秤主体段（80–120 词）",
                    "taskType": "task2_body",
                    "prompt": "In many cities, congestion charges are imposed on drivers entering downtown areas during weekday rush hours. Do the advantages of this policy outweigh the disadvantages? Assuming Body 1 has already acknowledged two drawbacks (extra commuting costs for outer-suburb workers and delivery scheduling friction), write Body 2 (80 to 120 words) presenting at least two enduring structural advantages and explicitly explaining why they outweigh those manageable drawbacks.",
                    "mustUse": ["outweighed", "enduring"],
                    "minWords": 80,
                    "maxWords": 120,
                    "modelParagraph": "Notwithstanding these manageable adjustment frictions, which municipalities can cushion through off-peak delivery exemptions and discounted suburban rail passes, the structural benefits of downtown congestion pricing carry far greater weight. Firstly, deterring nonessential solo car trips clears gridlocked arterial roads, slashing ambulance response times and curbing harmful roadside exhaust emissions. Furthermore, ring-fenced toll revenues generate a reliable funding stream to expand high-capacity metro and bus corridors across outer districts. Consequently, temporary motorist inconvenience is decisively outweighed by enduring public-health gains and fairer metropolitan mobility.",
                    "checklist": [
                        "段首用过秤枢纽句承接上段两项弊端，并点明其可通过豁免或公交补贴加以缓冲（显式降权）",
                        "段内清晰展开至少 2 项独立的结构性优势（如通行效率/减排健康 + 专款反哺轨道基建），满足复数 advantages",
                        "段尾用 outweighed by enduring... 完成最终轻重裁决，注意 outweighed 拼写准确（绝非 outweighted）",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw10_1",
                "cardType": "rule",
                "ruleTitleZh": "Advantages Outweigh Disadvantages 复数覆盖与重心排布铁律",
                "coreFormula": "至少 2 弊 + 2 利（严守复数）| 弱方置前（Body 1 让步降权）→ 强方压轴（Body 2 深度展开 + 衔接结论）",
                "pitfallSummaryZh": "两大禁忌：① 忽略复数 -s 只写 1 利 1 弊（甚至自曝 The only disadvantage）；② 拼错过去分词 outweighted（正确拼写为 outweighed，源自 weigh 而非 weight！）。",
                "remediationRoute": {
                    "unitId": "IW10",
                    "atomId": "atom:ielts:writing_iw10",
                    "stageIndex": 2,
                    "sliceId": "iw10_sl1_plural",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW10&stage=2",
                    "labelZh": "回看 IW10 复数利弊覆盖与跨境旅游手术解剖卡",
                },
                "variants": [
                    make_variant(
                        "iw10_dep1_v1",
                        "在『Do the advantages outweigh the disadvantages?』题型中，为什么写出 'The only disadvantage of studying abroad is high tuition.' 会直接触发 TR 扣分？",
                        "题干明确要求讨论复数 disadvantages，自限为唯一弊端未能覆盖至少两项不同维度的短板",
                        [
                            (
                                "因为在主张利大于弊的文章中提及超过一项缺点会冲淡主立场气势，所以让步段最多只允许点出一个弊端",
                                "误把“弱化弊端权重”当成“减少弊端数量”：即便主张利大于弊，题干复数 disadvantages 仍要求覆盖至少两项短板并加以限缩。",
                                "ielts:task2_plural_omission",
                            ),
                            (
                                "因为名词 tuition 属于可数名词单数，前面必须加上不定冠词写成 a high tuition 才符合英国学术语法规范",
                                "tuition（学费）在学术英语中为标准不可数名词，严禁加不定冠词 a。",
                                "core:articles_uncountable",
                            ),
                            (
                                "因为该句只点出了高昂学费这一项经济负担，却没有紧接着列举海外高校每年学费涨幅的精确小数统计",
                                "雅思议论文无需背诵精确学费涨幅数字，真正触发 TR 扣分的是 the only disadvantage 自限单数而漏掉第二项弊端维度。",
                                "ielts:task2_fake_anecdote",
                            ),
                        ],
                        "官方评分标准将单复数审题精度列为 Band 6 与 Band 7 的分水岭之一：见到复数 advantages / disadvantages，两边均需至少给出 2 个独立维度论点。",
                        example_sentence="Studying overseas entails two initial hurdles: steep tuition expenditure and linguistic adaptation stress.",
                        example_zh="海外留学伴随着两项初期挑战：高昂的学费开支与语言适应压力。",
                    ),
                    make_variant(
                        "iw10_dep1_v2",
                        "下列哪一句中的『压过/重于（outweigh）』动词拼写与被动语态语法 100% 正确？",
                        "Ultimately, these short-term hurdles are comfortably outweighed by lasting gains in transparency.",
                        [
                            (
                                "Ultimately, these short-term administrative hurdles are comfortably outweighted by enduring gains in transparency.",
                                "极高频拼写死穴！动词原形是 outweigh（不是 outweight），过去分词绝不能多写字母 t 变成 outweighted！",
                                "core:verb_valency",
                            ),
                            (
                                "Ultimately, these short-term administrative hurdles comfortably outweigh by enduring gains in public transparency.",
                                "主语是“短期阻力（轻方）”，后接介词 by 引出“持久收益（重方）”，漏掉系动词与过去分词 are outweighed 导致主被动颠倒。",
                                "core:passive_voice",
                            ),
                            (
                                "Ultimately, enduring gains in public transparency are outweighed these short-term administrative hurdles easily.",
                                "主语已是“持久收益（重方）”，应直接用主动语态 outweigh 接宾语，误加 are 构成错误被动结构。",
                                "core:passive_voice",
                            ),
                        ],
                        "牢记词形：主动语态为 Heavy gains outweigh minor costs；被动语态为 Minor costs are outweighed by heavy gains（全程无字母 t！）。",
                        example_sentence="Minor compliance costs are comfortably outweighed by enduring gains in financial transparency.",
                        example_zh="微小的合规成本远不及金融透明度提升所带来的持久收益。",
                    ),
                    make_variant(
                        "iw10_dep1_v3",
                        "当你主张『利大于弊』时，把两项弊端放在 Body 1、两项核心优势放在 Body 2 的最大结构优势是什么？",
                        "先在段一拆解弊端的可控性，再在段二压轴释放长远优势，能自然衔接结尾利大于弊的裁决",
                        [
                            (
                                "如果先把好处写在 Body 1、把严重弊端留在 Body 2 结尾且不加限缩，读者读完正文最后留下的全是负面印象",
                                "这正是先利后弊却忘记收束时的致命缺陷，因此题干问的是“先弊后利”的正向结构优势而非反例描述。",
                                "ielts:task2_weighing",
                            ),
                            (
                                "因为把弊端放在第一主体段就可以仅用一句话略过不展开，把其余全部篇幅都用来罗列正面好处套话",
                                "弱方同样必须包含两项复数弊端及合理机制，过度敷衍会导致任务覆盖失衡。",
                                "ielts:task2_plural_omission",
                            ),
                            (
                                "因为雅思考官硬性规定所有议论文的第一主体段都必须写坏话、第二主体段都必须写好话，否则会被直接扣减结构分",
                                "如果你主张『弊大于利』，恰恰应该反过来在 Body 1 先写好处并在 Body 2 压轴写致命弊端！顺序永远服从于“主立场压轴”。",
                                "ielts:task2_weighing",
                            ),
                        ],
                        "遵循『让步弱方置前 → 主张强方压轴』的修辞重心原理（End-weight Principle），能使全文论证势能一路推高至结论段。",
                        example_sentence="Notwithstanding initial setup expenses, nationwide fibre-optic networks deliver lasting productivity gains.",
                        example_zh="尽管存在初期建设开支，全国光纤网络仍能带来持久的生产率收益。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw10_2",
                "cardType": "rule",
                "ruleTitleZh": "显式称重三维天平（短期可控阵痛 vs 长期结构性红利）",
                "coreFormula": "三维比大小：① 时间（temporary vs enduring）② 可控性（mitigable via regulation vs intrinsic/irreversible）③ 范围（localised friction vs systemic dividend）",
                "pitfallSummaryZh": "严禁写成“一段列好处 + 一段列坏处 = 购物清单”，却没有任何句子论证为什么一方压过另一方！",
                "remediationRoute": {
                    "unitId": "IW10",
                    "atomId": "atom:ielts:writing_iw10",
                    "stageIndex": 2,
                    "sliceId": "iw10_sl2_weighing",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW10&stage=2",
                    "labelZh": "回看 IW10 三维显式称重天平切片",
                },
                "variants": [
                    make_variant(
                        "iw10_dep2_v1",
                        "下列哪组论证真正运用了『可控性 vs 结构性』天平证明“推广城市屋顶光伏发电利大于弊”？",
                        "指出初期补贴与并网波动可借分时电价和储能平抑，而脱碳降温收益则是跨代际结构红利",
                        [
                            (
                                "第一段说太阳能板能发很多干净的电，第二段说安装太阳能板特别贵而且阴天没太阳，最后总结说好处比坏处多",
                                "典型的“只摆菜不上秤”清单罗列，完全没有论证为什么发电收益能压过成本与阴天波动。",
                                "ielts:task2_weighing",
                            ),
                            (
                                "只围绕光伏发电清洁无污染的优势展开单边论证，通篇回避设备安装成本与阴雨天供电波动等现实短板",
                                "彻底回避 disadvantages 的单边写法违反了双边利弊权衡指令，无法构成有效的轻重比较。",
                                "ielts:task2_plural_omission",
                            ),
                            (
                                "把整篇篇幅花在客观分析近年来光伏组件制造成本为何持续下降，却未将安装成本与长期减排收益做轻重权衡",
                                "滑向解释光伏普及的产业价格成因（Why），偏离了比较政策利弊孰轻孰重（Outweigh）的核心审题契约。",
                                "ielts:task2_pos_neg_drift",
                            ),
                        ],
                        "把弊端锁定在“技术与制度可平抑的过渡问题”，把优势锁定在“跨代际能源安全与降碳”，天平倾斜理由无懈可击。",
                        example_sentence="Grid fluctuations can be buffered by battery storage, whereas clean energy generation yields lasting climate benefits.",
                        example_zh="电网波动可通过储能电池加以缓冲，而脱碳转型则能产生惠及多代人的长远效益。",
                    ),
                    make_variant(
                        "iw10_dep2_v2",
                        "如果某道题你判定『弊大于利（Disadvantages outweigh advantages）』（如“允许商业公司在小学校园内投放零食广告”），最核心的称重逻辑应当怎么搭？",
                        "承认广告能补充少量器材费但可由财政替代，而诱导儿童高糖饮食造成的代谢疾病隐患却伴随终身",
                        [
                            (
                                "第一段写商业广告能给小学带来买足球的赞助费，第二段写广告也会让小学生买很多薯片，结论直接宣布弊大于利",
                                "依然停留在两件事并排摆放，未揭示“器材费可替代 vs 少年健康受损不可逆”的权重差。",
                                "ielts:task2_weighing",
                            ),
                            (
                                "仅以个人童年喜欢购买电视广告零食的日常回忆充当全段论据，缺乏公共财政可替代性与长期健康代价的权重对比",
                                "第一人称童年购物回忆既缺乏社会普遍代表性，也未能构建“经费可替代 vs 健康损害持久”的显式过秤逻辑。",
                                "ielts:task2_fake_anecdote",
                            ),
                            (
                                "把两段篇幅都用来提出学校应开设营养健康课、家长应严控零花钱的对策建议，未对校园广告本身的利弊轻重做比较",
                                "误把利弊权衡文串台写成了问题对策报告（Solutions），漏掉了对赞助收益与健康风险的显式过秤。",
                                "ielts:task2_hybrid_twopart",
                            ),
                        ],
                        "证明“微利完全可由常规公共财政替代，而对未成年人健康行为的侵蚀却具有长期不可逆性”，是论证弊大于利的杀手锏。",
                        example_sentence="Modest corporate sponsorship pales beside the lifelong health costs of childhood metabolic disorders.",
                        example_zh="微薄的企业赞助经费与儿童代谢疾病所造成的终身健康代价相比微不足道。",
                    ),
                    make_variant(
                        "iw10_dep2_v3",
                        "在 Body 2 开头承接上一段弊端并转向主方优势时，注意介词与连词语法：下列哪句 100% 语法正确？",
                        "Notwithstanding these manageable drawbacks, regional rail links unlock lasting vitality.",
                        [
                            (
                                "Despite of these manageable drawbacks, expanding regional rail links unlocks lasting economic vitality.",
                                "语法硬伤：Despite 本身即是介词，后面绝对不能加 of（in spite of 才带 of）。",
                                "core:verb_valency",
                            ),
                            (
                                "Although these manageable drawbacks, expanding regional rail links unlocks lasting economic vitality.",
                                "语法硬伤：Although 是从属连词，后方必须接带谓语动词的完整从句，不能只接名词短语。",
                                "core:verb_valency",
                            ),
                            (
                                "Despite these manageable drawbacks exist, expanding regional rail links unlocks lasting economic vitality.",
                                "语法硬伤：介词 Despite 后直接跟了带限定谓语动词 exist 的主谓句（应删去 exist 或改为 Despite the fact that...）。",
                                "core:verb_valency",
                            ),
                        ],
                        "牢记介词三剑客 Despite / In spite of / Notwithstanding 后接纯名词短语，从属连词 Although / While 后接完整主谓从句！",
                        example_sentence="Notwithstanding these manageable drawbacks, expanding regional rail links unlocks lasting economic vitality.",
                        example_zh="尽管存在这些可控的弊端，扩建区域铁路干线依然能释放持久的经济活力。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IW11: Task 2 报告与混合双问类（纯客观 Causes & Solutions vs 半主观 Two-Part Questions）
# =============================================================================

_IW11_BEFORE = (
    "Nowadays, many young adults fall into heavy debt from online buy-now-pay-later credit apps. "
    "The main reason is that young shoppers are vain and buy expensive clothes on instalment apps "
    "without checking their monthly wages. To solve this credit trend, the government should pass strict "
    "laws on online borrowing apps, and the media should raise public awareness about late fees so young "
    "earners can protect their long-term savings."
)

_IW11_AFTER = (
    "Rising consumer debt among young adults stems primarily from one-tap instalment apps that obscure "
    "full repayment costs, alongside flat entry-level wages and high urban rents. As for its wider social "
    "impact, this surge in easy online borrowing is a largely negative trend. Although short-term credit "
    "can cover sudden urgent bills, heavy late fees trap young earners in debt cycles and delay long-term "
    "household savings."
)

IW11: Dict[str, Any] = {
    "unitId": "IW11",
    "atomId": "atom:ielts:writing_iw11",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 11,
    "code": "IW11",
    "titleZh": "Task 2 报告与混合双问类（纯客观 Causes & Solutions vs 半主观 Two-Part Questions）",
    "subtitleZh": "双问核心拆解：根治“政府立法提高意识”泛化假对策，精准区分纯客观报告与客观+主观混合双问",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.11"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么看到题干有两个问号就条件反射背诵“第一段写原因、第二段写政府提高公众意识”，结果直接跑题拿 5.0？",
        "scenarioContextZh": "双问高频审题血案：雅思带两个问号的题目分为截然不同的两类！第一类是**纯客观报告（What are the causes? What measures can be taken?）**；第二类是近年极高频的**半主观混合双问（Why is this happening? Is this a positive or negative trend?）**！把混合双问的第二问当成“提解决对策”来写，或者在纯对策段只会喊空话 'The government should raise public awareness'，都会遭到考官无情重罚！",
        "contrastivePair": {
            "wrongSentence": "To solve youth unemployment, the government should pass laws and raise public awareness about working hard.",
            "wrongNoteZh": "考官最反感的空洞敷衍套话！既没指明立什么法，也没对接前文诊断的具体失业病因，“提高努力工作意识”毫无可操作机制！",
            "rightSentence": "To bridge the skills mismatch diagnosed above, education ministries should co-design apprenticeship curricula with regional employers and subsidise certified technical placements.",
            "rightNoteZh": "精准咬死上一段诊断的“校企技能错配”病因，给出“联合设计学徒制课表 + 补贴认证实训岗位”的具体制度药方！",
        },
        "cognitiveInsightZh": "双问双轨铁律：① 纯客观报告（Causes/Problems + Solutions）：Body 1 客观诊出 `病因 A + 病因 B`，Body 2 必须 `药方 A' 对接病因 A + 药方 B' 对接病因 B`（执行主体 + 具体工具 + 作用机制，零空话口号！）；② 半主观混合双问（Objective Q1 + Normative Q2）：Body 1 客观回答第一问（成因或具体影响），Body 2 切换价值裁决回答第二问（好坏定性或立场表态），一问一段绝不串台！",
        "entryQuickCheck": make_quick_check(
            "iw11_s1_qc",
            "双问审题对比：面对混合双问真题『In many countries, fewer students are choosing to study science degrees at university. Why is this happening? What are the effects on society?』与『Why is this happening? Do you think this is a positive or negative development?』，两者的第二主体段有何本质区别？",
            "前者第二段客观分析人才缺口等社会影响；后者第二段必须给出该趋势偏负面或偏正面的价值裁决",
            [
                (
                    "没有任何实质区别，只要题干结尾出现两个问号，第二主体段一律背诵政府立法、媒体宣传与学校教育三段式对策模板",
                    "致命机械套路！两道题第二问分别问社会影响与价值好坏，均未要求提对策，硬套对策模板直接跑题。",
                    "ielts:task2_hybrid_twopart",
                ),
                (
                    "前者第二段必须用第一人称强烈谴责不学理科的大学生自私短视，后者第二段反而不能流露任何好坏倾向态度",
                    "彻底颠倒了语域契约：What are the effects 要求客观分析后果，而 positive or negative 才要求明确价值表态。",
                    "ielts:task2_hybrid_twopart",
                ),
                (
                    "两道题的第二主体段都只需要把第一主体段写过的理科难学原因换几个高级同义词重新强调一遍即可安全收尾",
                    "第二主体段继续重复第一问的原因会导致第二问彻底漏答，TR 项最高只能得 5 分。",
                    "ielts:task2_hybrid_twopart",
                ),
            ],
            "精准逐问对齐（1 Question = 1 Dedicated Body Paragraph）：问 Effects 写客观连锁后果，问 Positive/Negative 写规范性价值裁决，没问 Solutions 严禁瞎提政策建议！",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw11_sl1_causes",
                "branchTag": "objective_causes",
                "badge": "双问机制 1",
                "headlineZh": "纯客观病因诊断（Root-Cause Diagnosis）：挖制度与经济结构诱因，忌道德贴标签",
                "explanationZh": "回答 What are the causes / Why is this happening? 时，5.5 分考生爱贴廉价道德标签（because people today are lazy / greedy / selfish），这种道德指责既肤浅又导致下一段根本没法开具体药方！高分病因必须挖到**经济激励、城市规划、算法机制或制度缺位**（如高糖加工食品比生鲜便宜、远郊缺乏轨道配套、算法默认自动续费），每一条病因都自带可干预的政策抓手！",
                "formulaText": "This phenomenon stems primarily from [structural/economic driver A], compounded by [institutional/technological factor B].",
                "contrastivePair": {
                    "wrongSentence": "Household food waste is increasing rapidly because modern consumers are selfish and do not respect farmers.",
                    "wrongNoteZh": "把复杂的消费浪费简单归咎于“现代人自私不尊重农民”的道德谩骂，缺乏客观社会学分析深度。",
                    "rightSentence": "Mounting household food waste stems largely from supermarket multi-buy promotions that encourage bulk over-purchasing, compounded by confusing expiry-date labelling.",
                    "rightNoteZh": "精准锁定“超市捆绑促销诱导超量囤货 + 保质期标签晦涩误导丢弃”两大结构性成因，立刻为下文对策埋好伏笔！",
                },
                "microCheck": make_quick_check(
                    "iw11_s2_qc1",
                    "剖析『大城市年轻人日常体力活动严重不足（Why do many urban residents exercise too little?）』时，哪组病因最具备 Band 7.5 制度与环境深度？",
                    "一是长工时与跨区通勤挤压业余时间，二是高密度开发令社区缺乏近距离免费球场与绿道",
                    [
                        (
                            "主要是因为当代城市年轻人普遍道德意志薄弱、好吃懒做，每天下班只想躺在沙发上吃薯片拒绝流汗",
                            "贴“好吃懒做”的廉价道德标签既缺乏社会学客观性，也无法为下一段城市政策干预提供有效抓手。",
                            "ielts:task2_causal_chain",
                        ),
                        (
                            "我个人强烈认为不爱运动是一项极其负面的社会发展趋势，所以全体市民都应该立刻每天坚持跑十公里",
                            "答非所问！题干问的是 Why（为什么运动不足的客观原因），而非让你做正负面价值宣讲或喊口号。",
                            "ielts:task2_hybrid_twopart",
                        ),
                        (
                            "为了彻底解决市民不运动的问题，国家卫生部门应该马上颁布严厉法律对每周不跑步的上班族处以罚款",
                            "把本该诊断病因的段落串台写成了荒谬的强制罚款对策，审题阶段直接错位。",
                            "ielts:task2_vague_solution",
                        ),
                    ],
                    "从“工时通勤时间挤压（时间约束）”与“社区近距离公共运动空间匮乏（规划约束）”切入，客观深刻且与后续靶向药方严丝合缝。",
                ),
            },
            {
                "sliceId": "iw11_sl2_remedies",
                "branchTag": "targeted_solutions",
                "badge": "双问机制 2",
                "headlineZh": "1 对 1 靶向开方（Cause-Locked Remedies）：彻底戒除“政府立法+提高意识”泛化假对策",
                "explanationZh": "考官一看到 'The government should pass laws and raise public awareness' 就会直接按“模板化空洞对策（vague, memorised solutions）”压低 TR 分数！真正的 Band 7.5 对策段必须实行**靶向闭环**：上段诊了哪两个病因，本段就针对那两个病因一对一开方，写明『具体责任主体 + 政策/技术工具 + 如何切断上段病因传导链』！",
                "formulaText": "To counter [Root Cause A], [specific actor] should [concrete mechanism A']. Meanwhile, [Root Cause B] can be addressed by [concrete mechanism B'].",
                "contrastivePair": {
                    "wrongSentence": "To solve plastic pollution, governments must make strict laws and schools should raise people's environmental awareness.",
                    "wrongNoteZh": "放进雾霾、肥胖、网瘾、犯罪任何题目都能抄的“万金油废话”，零具体政策抓手，零因果闭合！",
                    "rightSentence": "To curb excessive packaging at source, regulators should impose extended producer-responsibility levies on non-recyclable plastics, while supermarkets can replace multi-buy food deals with flexible loose-produce pricing.",
                    "rightNoteZh": "生产者延伸责任税锁死不可回收包装，散装灵活计价锁死捆绑促销浪费，刀刀精准切在病根上！",
                },
                "microCheck": make_quick_check(
                    "iw11_s2_qc2",
                    "假如主体段一已诊断出『农村医生短缺源于：① 乡镇诊所薪资与职称晋升受限；② 偏远地区缺乏现成专科会诊设备支持』。主体段二哪组对策真正实现了 1 对 1 靶向闭环？",
                    "一方面设立乡村执业津贴与优先晋升通道，另一方面搭建省级医院与乡镇诊所的远程影像会诊专线",
                    [
                        (
                            "卫生部门应当大力加强思想道德宣传以提高医学院毕业生的奉献意识，同时出台严厉法律禁止任何乡村医生辞职",
                            "依赖空洞的“提高奉献意识”口号与不切实际的禁止辞职禁令，完全没有解决薪资与设备两大真实病根。",
                            "ielts:task2_vague_solution",
                        ),
                        (
                            "大城市中心区的交通拥堵也很严重，因此市政部门应该多修地铁并降低公交票价，方便农村患者坐火车进城看病",
                            "药不对症！题目要求解决“农村当地缺乏医生”，而非让所有农村居民长途跋涉进城挤大医院。",
                            "ielts:task2_vague_solution",
                        ),
                        (
                            "先表态非常认同改善基层医疗的重要性，随后复述偏远乡镇居民看病路途遥远的困难现状，却未提出任何可执行制度方案",
                            "既混入 Agree/Disagree 主观表态套话，又仅原地复述看病难现状，未能交付对应前文病因的具体治理举措。",
                            "ielts:task2_vague_solution",
                        ),
                    ],
                    "执业津贴与晋升通道精准化解“薪资晋升瓶颈”，远程影像专线精准化解“基层孤立无专科设备支撑”，精准达成 1:1 因果对锁。",
                ),
            },
            {
                "sliceId": "iw11_sl3_hybrid",
                "branchTag": "hybrid_twopart",
                "badge": "混合双问核心",
                "headlineZh": "半主观混合双问（Hybrid Two-Part）：一客观 + 一主观双引擎，严禁擅自加戏提对策",
                "explanationZh": "遇到『Why is this happening? Do you think it is a positive or negative trend?』（或『What problems does this cause? Should governments ban it?』），先把两问的语域属性标出来：**Q1 是客观事实分析段（Why / What effects）**，**Q2 是主观规范裁决段（Positive/Negative / Should...）**！首段用两句话分别简答 Q1 和 Q2；Body 1 专答 Q1；Body 2 专答 Q2；结尾合拢两问——题干没问 Solutions 时，一个字的对策建议都不要乱塞！",
                "formulaText": "Intro: Brief answer to Q1 + Clear stance on Q2 | Body 1: Objective analysis of Q1 | Body 2: Normative evaluation of Q2.",
                "contrastivePair": {
                    "wrongSentence": "In the first paragraph I explained why teenagers idolise internet celebrities, so in this second paragraph I will suggest three ways parents can ban phones.",
                    "wrongNoteZh": "如果第二问是 Is this a positive or negative development?，擅自把第二段写成“家长禁手机对策”就等于第二问交了白卷！",
                    "rightSentence": "Turning to its wider impact, idolising commercial influencers is a predominantly negative trend, as curated luxury lifestyles foster materialistic anxiety and erode adolescents' appreciation for patient skill-building.",
                    "rightNoteZh": "用 Turning to its wider impact 清晰切换到第二问，正面给出 predominantly negative trend 裁决并拆解心理危害！",
                },
                "microCheck": make_quick_check(
                    "iw11_s2_qc3",
                    "真题：『Nowadays, many people choose to rent their homes throughout their lives rather than buying property. Why is this the case? Is this a positive or negative development?』下列哪个四段式蓝图 100% 严守混合双问契约？",
                    "首段简答成因并定性偏负面；段一客观剖析高房价与跨城流动两大成因；段二评估迁居灵活度不及退休居住不稳故弊大于利",
                    [
                        (
                            "首段复述题干背景；主体段一分析为什么年轻人买不起房；主体段二提出政府应当限购炒房并多建公租房的三大政策建议；结尾呼吁房价早日下跌",
                            "经典双问串台事故：把第二问的“正负面价值判断”擅自篡改成了未要求作答的“政府住房调控对策”。",
                            "ielts:task2_hybrid_twopart",
                        ),
                        (
                            "首段表态租房好坏参半；主体段一详写租房的三大生活好处；主体段二详写买房的三大资产好处；全文完全不回答为什么越来越多人选择终身租房",
                            "把混合双问误当成单纯利弊比较，导致第一问 Why is this the case 彻底交了白卷。",
                            "ielts:task2_hybrid_twopart",
                        ),
                        (
                            "整篇用四个自然段分别列举高利率、土地稀缺、建材涨价和晚婚四个租房原因，仅在全文最后一句顺带写四个字 this is very negative",
                            "严重篇幅失衡：第二问仅用四个单词空喊结论而无任何后果评估论证，属于第二项任务未充分展开。",
                            "ielts:task2_hybrid_twopart",
                        ),
                    ],
                    "Body 1 客观答透 Q1（Why），Body 2 规范评判 Q2（Positive or Negative，含短板权衡），绝不串台写成未要求作答的“政府调控房价对策文”！",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw11_bac_hybrid",
            "title": "青年先买后付消费债（半主观混合双问）：从“道德贴标签+假对策串台”到双问精准对齐",
            "promptContextZh": "真题靶向：In many countries, personal debt among young adults is rising rapidly due to online buy-now-pay-later credit schemes. Why is this happening? Is this a positive or negative development?",
            "beforeLabel": "Band 5.5 道德指责 + 误答假对策跑题稿",
            "draftBefore": _IW11_BEFORE,
            "afterLabel": "Band 7.5 客观成因诊断 + 规范价值裁决稿",
            "draftAfter": _IW11_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw11_sp1",
                    _IW11_BEFORE,
                    _IW11_AFTER,
                    "The main reason is that young shoppers are vain and buy expensive clothes on instalment apps without checking their monthly wages.",
                    "Rising consumer debt among young adults stems primarily from one-tap instalment apps that obscure full repayment costs, alongside flat entry-level wages and high urban rents.",
                    "TR 第一问深度病因诊断",
                    "将青年分期负债简单归咎于“爱慕虚荣买贵衣服不看工资”的肤浅道德指责，缺乏产品机制与生活成本层面的客观剖析。",
                    "保留 instalment apps 与 wages 核心要素，升级为“单次点击分期界面掩盖真实还款成本 + 起薪停滞与城市高房租挤压”双重结构性成因。",
                ),
                make_surgery_point(
                    "iw11_sp2",
                    _IW11_BEFORE,
                    _IW11_AFTER,
                    "To solve this credit trend, the government should pass strict laws on online borrowing apps,",
                    "As for its wider social impact, this surge in easy online borrowing is a largely negative trend.",
                    "TR 纠偏第二问假对策串台跑题",
                    "致命审题偏离！题干第二问明明要求判断 Is this a positive or negative development?，原稿却以 To solve this credit trend 串台写成政府立法对策。",
                    "锁定同一 online borrowing 趋势主体，用 As for its wider social impact 切换到第二问价值评估语域，明确落锤 largely negative trend。",
                ),
                make_surgery_point(
                    "iw11_sp3",
                    _IW11_BEFORE,
                    _IW11_AFTER,
                    "and the media should raise public awareness about late fees so young earners can protect their long-term savings.",
                    "Although short-term credit can cover sudden urgent bills, heavy late fees trap young earners in debt cycles and delay long-term household savings.",
                    "TR + LR 淘汰提高意识空话并拆解危害链",
                    "继续堆砌 media should raise public awareness 空洞对策口号，仅笼统提及 late fees 与 savings 而未评估信贷常态化的净后果。",
                    "保留 late fees、young earners 与 long-term savings 核心锚点，先让步承认短期应急周转作用，再深挖“高额滞纳金债务循环与推迟家庭长期储蓄”的负面传导链。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "stems primarily from",
                    "zh": "主要源于……（引出深层结构性成因）",
                    "exampleEn": "Chronic traffic gridlock in outer districts stems primarily from dispersed suburban sprawl without rail links.",
                    "exampleZh": "远郊地区长期的交通瘫痪主要源于缺乏轨道交通配套的无序郊区扩张。",
                },
                {
                    "phrase": "obscure full repayment costs",
                    "zh": "掩盖并淡化了真实的总体还款成本",
                    "exampleEn": "Single-tap mobile credit screens often obscure full repayment costs for inexperienced undergraduate shoppers.",
                    "exampleZh": "单次点击的手机信贷界面往往会向缺乏经验的大学生消费者掩盖真实的总体还款成本。",
                },
                {
                    "phrase": "delay long-term household savings",
                    "zh": "推迟并侵蚀家庭的长期储蓄积累",
                    "exampleEn": "High-interest consumer instalments frequently delay long-term household savings among early-career graduates.",
                    "exampleZh": "高息消费分期往往会推迟职场新人家庭的长期储蓄积累。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw11_s3_d1",
                "tierLabel": "locate",
                "branchTag": "hybrid_twopart",
                "errorTags": ["ielts:task2_hybrid_twopart"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "双问排雷：纯客观报告 vs 半主观混合双问审题分流",
                    "questions": [
                        make_mcq_question(
                            "iw11_s3_d1_q1",
                            "仔细对比以下四道双问题干，哪一道属于**绝不能把第二主体段写成“政府解决措施（Solutions）”**的半主观混合双问？",
                            "Many historical sites are mainly visited by tourists rather than locals. Why is this the case? Is this a positive or negative trend?",
                            [
                                (
                                    "Many museums and historical sites are mainly visited by tourists rather than local residents. Why is this happening, and what can be done to attract more local people?",
                                    "该题第二问明确询问 what can be done to attract more local people，属于标准纯客观成因与对策报告题。",
                                    "ielts:task2_hybrid_twopart",
                                ),
                                (
                                    "Plastic waste in oceans is reaching critical levels worldwide. What problems does this cause for marine life, and what measures should governments and industries take?",
                                    "该题两问分别为客观危害（What problems）与解决措施（what measures），第二段理应撰写具体治理对策。",
                                    "ielts:task2_hybrid_twopart",
                                ),
                                (
                                    "In many cities, antisocial behaviour on public transport is becoming more common. What are the main causes of this issue, and how could authorities tackle it?",
                                    "该题第二问 how could authorities tackle it 直接要求提出主管部门的解决举措，并非正负面价值判断。",
                                    "ielts:task2_hybrid_twopart",
                                ),
                            ],
                            "只有正确项第二问是 Is this a positive or negative trend?（要求对“游客多本地人少”作出利弊价值裁决），其余三题第二问均明确询问对策！",
                        )
                    ],
                },
            },
            {
                "drillId": "iw11_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "targeted_solutions",
                "errorTags": ["ielts:task2_vague_solution"],
                "drill": make_spot_and_fix_choice(
                    "切除“政府提高公众意识”泛化空话病灶（训练 1）",
                    "为遏制上文指出的快餐企业针对儿童的精准垃圾食品营销，监管机构应禁止在晚间九点前的家庭电视与青少年视频流中投放高糖食品广告。",
                    [
                        "To counter aggressive junk-food marketing aimed at children,",
                        "the government should pass good laws and raise public awareness,",
                        "thereby reducing adolescents' daily exposure",
                        "to persuasive sugary-snack promotions.",
                    ],
                    1,
                    "regulators should curb sugary adverts before nine o'clock on family TV,",
                    [
                        (
                            "society should launch moral campaigns reminding parents about healthy food,",
                            "仍停留于泛泛的道德宣传呼吁，未针对“快餐企业精准营销”明确监管主体与广告时段限制工具。",
                            "ielts:task2_vague_solution",
                        ),
                        (
                            "parents often complain that sweet snacks appear near local school gates,",
                            "误把对策主句写成了家长的现象抱怨，既未给出具体治理举措，又导致后文 thereby reducing... 逻辑错位。",
                            "ielts:task2_vague_solution",
                        ),
                        (
                            "broadcast regulators restricting sugary advertisements before nine on family TV,",
                            "把主句唯一谓语动词改成了现在分词 restricting，导致整句没有限定谓语动词而沦为残片。",
                            "core:sentence_fragment",
                        ),
                    ],
                    "To counter aggressive junk-food marketing aimed at children, regulators should curb sugary adverts before nine o'clock on family TV, thereby reducing adolescents' daily exposure to persuasive sugary-snack promotions.",
                    "用“监管机构限制晚九点前家庭电视高糖广告（执行主体+具体限制工具）”替代空洞无抓手的 pass good laws and raise awareness。",
                    grammar_hint="定位句中毫无操作机制的泛化对策套话，将其替换为精准对接“儿童垃圾食品营销”的具体监管工具。",
                    error_tag="ielts:task2_vague_solution",
                ),
            },
            {
                "drillId": "iw11_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "objective_causes",
                "errorTags": ["ielts:task2_causal_chain", "core:verb_valency"],
                "drill": make_spot_and_fix_choice(
                    "升级肤浅道德指责与修复 attribute 介词搭配（训练 2）",
                    "基层护理人员流失加剧在很大程度上归因于高负荷夜班轮值与停滞不前的公立薪酬标准。",
                    [
                        "Escalating attrition among frontline nurses",
                        "is largely blamed because nurses today are too greedy",
                        "alongside chronic understaffing",
                        "on overnight hospital wards.",
                    ],
                    1,
                    "is largely attributable to stagnant public-sector pay",
                    [
                        (
                            "is largely attributed for stagnant public-sector pay scales",
                            "介词错配硬伤：be attributed / attributable 后面必须搭配介词 to，严禁配 for！",
                            "core:verb_valency",
                        ),
                        (
                            "is largely resulted from stagnant public-sector pay scales",
                            "不及物短语动词 result from 无被动语态，写出 is resulted from 属于经典中式被动错误！",
                            "core:passive_voice",
                        ),
                        (
                            "happens since young nurses hate helping sick patients today",
                            "依旧停留在毫无根据的职业道德抹黑，且与后文 alongside 名词短语语法衔接生硬。",
                            "ielts:task2_causal_chain",
                        ),
                    ],
                    "Escalating attrition among frontline nurses is largely attributable to stagnant public-sector pay alongside chronic understaffing on overnight hospital wards.",
                    "剔除“护士贪财”的荒谬道德指责，改用地道归因结构 be attributable to + 客观制度病因（公立薪酬停滞 + 夜班人手长期短缺）。",
                    grammar_hint="剔除主观道德贬损，注意『归因于』的标准学术形容词短语搭配介词 to，且严禁将 result from 写成被动语态。",
                    error_tag="core:verb_valency",
                ),
            },
            {
                "drillId": "iw11_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "hybrid_twopart",
                "errorTags": ["ielts:task2_hybrid_twopart"],
                "drill": make_spot_and_fix_choice(
                    "防止混合双问第二段串台写成“提对策”（训练 3）",
                    "至于这一现象的社会影响，我坚信成年子女与父母同住到三十岁总体上是一项务实且积极的适应性选择，因为共享居住成本有助于年轻人在房价高企期积累首付储蓄。",
                    [
                        "Turning to the second question,",
                        "the government must build millions of free flats and raise awareness,",
                        "as pooling household expenses helps young earners accumulate deposit savings",
                        "amid steep metropolitan housing costs.",
                    ],
                    1,
                    "multigenerational living is a largely pragmatic positive adaptation,",
                    [
                        (
                            "young adults live with parents because university takes four full years,",
                            "第二段本该回答 Is this positive or negative?，却继续原地重复第一段已经写过的成因（Why）。",
                            "ielts:task2_pos_neg_drift",
                        ),
                        (
                            "different families have different feelings so nobody can ever judge it,",
                            "逃避第二问要求的明确价值判断，且与后文 as 从句论证正面储蓄效益产生逻辑断层。",
                            "ielts:task2_position",
                        ),
                        (
                            "extended multigenerational living represent a pragmatic positive trend,",
                            "动名词短语 extended multigenerational living 作主语须配单数谓语 represents，此处主谓不一致。",
                            "core:subject_verb_agreement",
                        ),
                    ],
                    "Turning to the second question, multigenerational living is a largely pragmatic positive adaptation, as pooling household expenses helps young earners accumulate deposit savings amid steep metropolitan housing costs.",
                    "混合双问第二问要求做正负价值判断（positive/negative），绝不能串台写成“政府盖免费房并提高意识”的对策句！",
                    grammar_hint="后文 as 从句正在论证“分摊开支帮助积累首付”的积极效益，修正主句中答非所问的政府对策套话。",
                    error_tag="ielts:task2_hybrid_twopart",
                ),
            },
            {
                "drillId": "iw11_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "targeted_solutions",
                "errorTags": ["ielts:task2_vague_solution"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "病因—药方 1:1 咬合度检验",
                    "questions": [
                        make_mcq_question(
                            "iw11_s3_d5_q1",
                            "某 Causes & Solutions 作文在主体段一诊断出两个病因：① 电子产品厂商故意采用胶水封死电池与专有螺丝阻止维修；② 官方售后更换零件报价几乎接近买新机。下列哪组主体段二对策实现了 100% 靶向咬合？",
                            "针对①强制推行模块化可拆卸电池设计标准；针对②减免独立维修店税费并要求原厂平价供应零配件",
                            [
                                (
                                    "针对上述电子垃圾难题，环保部应当在电视台播放公益广告提高全体国民爱护手机的意识，中小学也应举办保护地球主题演讲比赛",
                                    "背诵“提高节约意识与举办演讲比赛”万金油模板，对厂商胶水封机与原厂配件垄断高价毫无制约力。",
                                    "ielts:task2_vague_solution",
                                ),
                                (
                                    "市政环卫部门应当在每个居民小区门口多摆放三个不同颜色的分类塑料垃圾桶，并对在街心公园乱丢果皮纸屑的行人处以罚款",
                                    "张冠李戴！公园果皮箱分类解决的是生活垃圾乱扔，根本无法延长电子产品维修寿命。",
                                    "ielts:task2_vague_solution",
                                ),
                                (
                                    "广大年轻消费者应该立即卸载所有网购软件并彻底回到不用智能手机的传统纸质书信时代，从而一劳永逸消除电子废弃物烦恼",
                                    "因噎废食式的极端倒退空想完全脱离现代社会现实，不具备任何公共政策可行性。",
                                    "ielts:task2_vague_solution",
                                ),
                            ],
                            "模块化设计标准精准拆解“胶水封死硬件壁垒（病因①）”，开放平价配件与维修减税精准击破“换件贵过买新机（病因②）”，滴水不漏！",
                        )
                    ],
                },
            },
            {
                "drillId": "iw11_s3_d6",
                "tierLabel": "transform",
                "branchTag": "objective_causes",
                "errorTags": ["ielts:task2_causal_chain"],
                "drill": make_causal_chain(
                    "纯客观报告『双重病因诊断 → 靶向制度干预』闭环链",
                    [
                        "电信网络诈骗高发主要归因于企业客户数据库防护薄弱导致隐私泄露",
                        "并因跨境洗钱账户追踪滞后而进一步恶化",
                        "因此立法机关必须确立严厉的数据泄露连带问责制以从源头切断诈骗链条",
                    ],
                    "Rampant telecom fraud is largely [0] to lax corporate data protection and further [1] by delayed cross-border account tracing, requiring lawmakers to enforce strict data-breach liability.",
                    ["attributable", "compounded"],
                    ["resulted", "benefited", "praised"],
                ),
            },
            {
                "drillId": "iw11_s3_d7",
                "tierLabel": "transform",
                "branchTag": "targeted_solutions",
                "errorTags": ["ielts:task2_vague_solution"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "对策段“缓解/根除具体病灶”高分及物动词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "To ____ this skills mismatch between university syllabuses and emerging industries, faculties should co-develop final-year practical modules with accredited engineering employers.",
                    "answers": [["remedy", "rectify", "bridge", "address"]],
                    "explanation": "To remedy / rectify / bridge / address this skills mismatch 能够用指代词 this 直接锁死上一段诊断出的具体病灶。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw11_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "objective_causes",
                "errorTags": ["core:passive_voice"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "根治 is resulted from 中式错误被动归因句",
                    "zhIntent": "青少年睡眠不足加剧在很大程度上源于晚间电子屏幕蓝光刺激与过早的到校时间安排。",
                    "segments": [
                        "Chronic sleep deprivation among secondary pupils",
                        "is largely resulted from",
                        "late-evening blue-light screen exposure",
                        "coupled with excessively early school start times.",
                    ],
                    "flawedSegmentIndex": 1,
                    "grammarHint": "不及物动词短语无被动语态！请将其修正为主动语态或标准的『系动词 + 形容词 + 介词 to』归因结构。",
                    "fixMode": "input",
                    "acceptedFixes": [
                        "stems largely from",
                        "results largely from",
                        "is largely attributable to",
                        "arises largely from",
                    ],
                    "correctedFullSentence": "Chronic sleep deprivation among secondary pupils stems largely from late-evening blue-light screen exposure coupled with excessively early school start times.",
                    "explanationZh": "result from / stem from / arise from 均为不及物主动短语，严禁加 is 写成被动！若用系表结构则须写 is largely attributable to。",
                    "errorTag": "core:passive_voice",
                },
            },
            {
                "drillId": "iw11_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "targeted_solutions",
                "errorTags": ["ielts:task2_vague_solution"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "1 对 1 靶向对策主体段实战（严禁“提高意识”空话 · 80–120 词）",
                    "taskType": "task2_body",
                    "prompt": "In a Causes and Solutions essay on urban household food waste, assume Body 1 has diagnosed two specific root causes. First, supermarket multi-buy deals induce shoppers to buy excess perishable food; second, confusing date labels cause families to discard safe groceries early. Write Body 2 (80 to 120 words) proposing two concrete, cause-locked remedies without using vague filler like 'raise public awareness'.",
                    "mustUse": ["standardise", "perishable"],
                    "minWords": 80,
                    "maxWords": 120,
                    "modelParagraph": "Targeted regulatory and retail reforms can effectively tackle both drivers of domestic food waste at source. First, to curb promotional over-purchasing, consumer-affairs ministries should restrict multi-buy discounts on highly perishable produce and require supermarkets to offer loose vegetables at equivalent unit prices, enabling single-person households to buy exact quantities. Second, food-safety authorities must standardise packaging date labels into a single clear safety deadline while removing misleading display-until dates from shelf-stable staples. Together, transparent unit pricing and unambiguous labelling prevent avoidable kitchen disposal far more reliably than generic moral appeals.",
                    "checklist": [
                        "对策一精准锁死病因①（捆绑促销）：提出限制生鲜捆绑折扣、实行散装同单价计费等具体零售机制",
                        "对策二精准锁死病因②（标签混乱）：提出统一简化保质期安全标签、剔除误导性陈列日期",
                        "全程零 'pass strict laws and raise public awareness' 空洞敷衍套话，责任主体与传导机制清晰",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw11_1",
                "cardType": "rule",
                "ruleTitleZh": "Causes & Solutions 靶向对锁铁律（病因 A/B ↔ 药方 A'/B'，零泛化空话）",
                "coreFormula": "Body 1: 结构病因 A + B（忌 is resulted from 与道德谩骂）→ Body 2: 责任主体 + 具体政策工具 A' + B'（忌 raise awareness 空喊）",
                "pitfallSummaryZh": "两大红线：① 严禁写 'is resulted from'（应写 stems from / is attributable to）；② 严禁在 Body 2 抛开 Body 1 病因背诵“政府立法、媒体提高意识”泛化假对策！",
                "remediationRoute": {
                    "unitId": "IW11",
                    "atomId": "atom:ielts:writing_iw11",
                    "stageIndex": 2,
                    "sliceId": "iw11_sl2_remedies",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW11&stage=2",
                    "labelZh": "回看 IW11 病因—药方 1:1 靶向闭环切片",
                },
                "variants": [
                    make_variant(
                        "iw11_dep1_v1",
                        "下列哪一句对现象成因的学术归因在语法语态与介词搭配上 100% 无误？",
                        "Declining valley biodiversity is largely attributable to monoculture farming and pesticide runoff.",
                        [
                            (
                                "Declining biodiversity in agricultural valleys is largely resulted from monoculture farming and heavy pesticide runoff.",
                                "中式语法重灾区：不及物动词短语 result from 绝对不能用于被动语态（应改为 results largely from）。",
                                "core:passive_voice",
                            ),
                            (
                                "Declining biodiversity in agricultural valleys is largely attributed for monoculture farming and pesticide runoff.",
                                "固定搭配介词错误：attribute A to B / be attributable to B 必须配介词 to，不能配 for。",
                                "core:verb_valency",
                            ),
                            (
                                "Declining biodiversity happens mainly because rural communities lack moral respect for wild birds and wildflowers.",
                                "流于主观空泛的道德归咎，完全缺失单一作物耕作模式与农药径流等客观农业生态机制。",
                                "ielts:task2_causal_chain",
                            ),
                        ],
                        "is largely attributable to / stems primarily from 是雅思报告类作文剖析客观成因最安全、最高分的学术句核。",
                        example_sentence="Declining river biodiversity is largely attributable to untreated industrial effluent and agricultural runoff.",
                        example_zh="河流生物多样性的下降在很大程度上归因于未经处理的工业废水与农业径流。",
                    ),
                    make_variant(
                        "iw11_dep1_v2",
                        "为什么 'The government should pass strict laws and media should raise public awareness.' 被雅思考官视为典型的 5.5 分低效对策？",
                        "它没有交代具体立法管什么行为、靠什么激励或惩罚机制切断前文诊断的特定病根，属于可套进任何题目的空洞背诵套话",
                        [
                            (
                                "因为雅思考官在问题解决类作文中严禁出现政府或媒体作为对策主语，所有措施必须全部由普通居民个人独立完成",
                                "政府监管机构与媒体完全可以作为合法的执行主体，扣分根源在于未写明具体政策工具与针对性传导机制。",
                                "ielts:task2_vague_solution",
                            ),
                            (
                                "因为这句话使用了情态动词 should，而雅思大作文规定提建议时必须全部使用虚拟语气倒装句",
                                "情态动词 should / could / ought to 在对策段完全地道自然，无需强行堆砌生硬倒装。",
                                "core:grammar_g01",
                            ),
                            (
                                "因为这句话字数太短，只要把 strict 换成 exceedingly stringent 就能立刻从五分变成八分",
                                "给空洞口号换生僻大词依然没有补齐政策机制（Who does What concrete mechanism to solve Cause X），照样低分！",
                                "ielts:task2_cliche_template",
                            ),
                        ],
                        "哪怕确实需要宣传或立法，也必须具象化为“强制包装正面标注红黄绿高糖警示标”或“对高峰单人驾车征收阶梯拥堵费”等可落地工具。",
                        example_sentence="Municipal councils should introduce tiered congestion tariffs and subsidise park-and-ride commuter hubs.",
                        example_zh="市政议会应当引入阶梯式拥堵收费制度，并补贴郊区停车换乘枢纽。",
                    ),
                    make_variant(
                        "iw11_dep1_v3",
                        "在 Causes & Solutions 报告文中，如何检查自己的主体段二（Solutions）是否做到了高分连贯性（CC 7.5+）？",
                        "检查每一条对策是否都能在主体段一中找到唯一对应的具体病因，实现『诊断出什么病，就开什么靶向药』的严密闭环",
                        [
                            (
                                "确保主体段二提出的三个对策与主体段一分析的两个原因完全无关，以此展示作者思维发散跳跃的广度",
                                "药不对症（如前文诊出“房租贵”，后文开方“多种树”）会导致全文逻辑链断裂，TR 与 CC 双双受罚。",
                                "ielts:task2_vague_solution",
                            ),
                            (
                                "在主体段二的每一句话开头依次写上 Firstly, Secondly, Thirdly, Fourthly, Fifthly 五个序数词凑齐排比",
                                "一段塞入五个未展开的碎片点子只会沦为清单罗列（bullet-point listing），每点都无法深入展开。",
                                "ielts:task2_cohesion_mechanical",
                            ),
                            (
                                "在主体段二彻底推翻主体段一的原因分析，改口争辩该社会问题其实是一件大好事不需要解决",
                                "在纯客观问题解决文中突然改口“问题无需解决”属于严重跑题与自相矛盾。",
                                "ielts:task2_hybrid_twopart",
                            ),
                        ],
                        "两段之间用 To address this infrastructure bottleneck / To counter such pricing distortions 回指上段病因，整篇文章浑然一体！",
                        example_sentence="To counter such pricing distortions, agricultural subsidies should shift towards sustainable crop rotation.",
                        example_zh="为纠正此类价格扭曲，农业补贴应当转向支持可持续的农作物轮作。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw11_2",
                "cardType": "rule",
                "ruleTitleZh": "半主观混合双问防串台铁律（1 问 1 段：客观分析 + 价值裁决）",
                "coreFormula": "见到『Why...? + Is this positive/negative?（或 Should...?）』→ Body 1 客观答 Q1 | Body 2 主观裁决 Q2（严禁擅自写对策！）",
                "pitfallSummaryZh": "考场最高频惨案：一看见第一个问号是 Why is this happening?，看都不看第二个问号就把第二段写成“政府该怎么解决”，导致第二问零分！",
                "remediationRoute": {
                    "unitId": "IW11",
                    "atomId": "atom:ielts:writing_iw11",
                    "stageIndex": 2,
                    "sliceId": "iw11_sl3_hybrid",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW11&stage=2",
                    "labelZh": "回看 IW11 混合双问双引擎与青年消费债手术卡",
                },
                "variants": [
                    make_variant(
                        "iw11_dep2_v1",
                        "真题：『Today, many people spend less time cooking at home and eat out more frequently. Why is this happening? Do you think this is a positive or negative development?』正确的段落分工是？",
                        "段一剖析工时延长与外卖降本两大成因；段二对比省时便利与营养失衡，明确裁决总体偏负面",
                        [
                            (
                                "首段复述背景；主体段一剖析为什么大家不爱做饭；主体段二提出政府应当强制关闭一半快餐店并在中小学开设必修厨艺课的对策",
                                "典型双问串台跑题！题干第二问是价值判断（positive or negative），根本没问解决措施（what solutions）！",
                                "ielts:task2_hybrid_twopart",
                            ),
                            (
                                "主体段一写外出就餐能促进餐饮业就业，主体段二写外卖高油高盐损害心血管健康，全文只字不提为什么大家越来越少在家做饭",
                                "把混合双问当成了纯粹的利弊权衡文，彻底漏答了第一问 Why is this happening?，TR 封顶 5 分。",
                                "ielts:task2_hybrid_twopart",
                            ),
                            (
                                "主体段一和主体段二全部用来分析现代厨房面积太小和超市买菜排队长的原因，对外出就餐究竟好还是坏的价值判断绝口不提",
                                "只答了第一问，完全漏答第二问的价值定性，任务完成度砍半。",
                                "ielts:task2_hybrid_twopart",
                            ),
                        ],
                        "动笔前花 10 秒给两个问号画框编号：Q1=Why（客观成因段），Q2=Positive/Negative（主观价值评估段），一问一段零漏答！",
                        example_sentence="Regarding its wider social impact, habitual reliance on restaurant dining represents a largely detrimental trend.",
                        example_zh="就其更广泛的社会影响而言，习惯性依赖外出就餐总体上构成了一项负面趋势。",
                    ),
                    make_variant(
                        "iw11_dep2_v2",
                        "在混合双问（如『What problems does noisy urban living cause? Should governments impose stricter noise limits on businesses?』）的首段中，必须完成什么动作？",
                        "简明概括睡眠受损等核心客观危害，并明确亮出支持分时段分级限噪的第二问立场",
                        [
                            (
                                "只改写题干背景句，然后写一句空洞套话 This essay will discuss these two very interesting urban questions below",
                                "空头支票预告句未能在首段呈现对第二问（Should governments...）的明确立场，违背 position clear throughout。",
                                "ielts:task2_cliche_template",
                            ),
                            (
                                "在首段只回答城市噪音会让人失眠，故意把政府到底该不该限制商业噪音藏成悬念留到全文最后一行才揭晓",
                                "悬念式藏立场会让考官在前三段判定立场缺失或模糊，学术议论文严禁玩侦探小说悬念。",
                                "ielts:task2_position",
                            ),
                            (
                                "在首段详细罗列三条限制夜间施工与商业音响的具体立法细则，却只字不提城市噪音对居民身心造成的客观问题",
                                "首段漏掉了对第一问（What problems does it cause?）的核心概括，未能实现混合双问的首段均衡锚定。",
                                "ielts:task2_hybrid_twopart",
                            ),
                        ],
                        "首段双问双答（一句话锚定 Q1 客观主线 + 一句话锁定 Q2 规范立场），能让考官在十秒内确认你审题零偏差！",
                        example_sentence="Persistent urban noise undermines restorative sleep, warranting stricter night-time decibel limits on commercial venues.",
                        example_zh="持续的城市噪音会破坏恢复性睡眠，因此有必要对商业场所实施更严格的夜间分贝限制。",
                    ),
                    make_variant(
                        "iw11_dep2_v3",
                        "当混合双问从主体段一（答完客观成因 Q1）跨入主体段二（开启主观价值判断 Q2）时，下列哪个段首路标词最能让考官一眼看清“已切换至第二问”？",
                        "Turning to the broader societal implications of this shift, I contend that...",
                        [
                            (
                                "To solve these two serious causes mentioned above, authorities must immediately raise awareness...",
                                "一开口 To solve... 就暴露了串台误写成 Solutions 对策段的致命审题事故！",
                                "ielts:task2_hybrid_twopart",
                            ),
                            (
                                "Furthermore, another major reason why this phenomenon keeps happening every year is that...",
                                "继续停留在第一问（reason why），导致第二主体段依然在答 Q1 而挤占了 Q2 的篇幅。",
                                "ielts:task2_hybrid_twopart",
                            ),
                            (
                                "In addition, many urban citizens also have different personal habits regarding daily noise and leisure...",
                                "递进词 In addition 未能标示从成因危害分析向政策规范裁决的换挡，且内容偏离限噪立法立场。",
                                "ielts:task2_hybrid_twopart",
                            ),
                        ],
                        "Turning to the broader societal implications / Regarding whether this trend benefits society, I maintain that... 是最清晰的 Q1→Q2 换挡路标！",
                        example_sentence="Turning to the broader societal implications, I maintain that this shift yields net educational benefits.",
                        example_zh="谈及更广泛的社会影响，我认为这一转变能够产生净教育收益。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IW12: Task 2 十大高频母题底层逻辑核与高分学术词伙迁移网（告别空洞套话模板）
# =============================================================================

_IW12_BEFORE = (
    "Nowadays, many people argue about whether government should spend public tax money on outer space "
    "research or on domestic welfare. Expensive space projects take away budget from busy public hospitals, "
    "however, satellites are very useful for weather forecasts and modern farming. Therefore, I think "
    "government should put basic social welfare first, and still give some money to useful space programmes."
)

_IW12_AFTER = (
    "Growing budget pressures have intensified public scrutiny of how governments divide finite tax "
    "revenue between space research and domestic welfare. While costly space missions carry a steep "
    "opportunity cost for underfunded public hospitals, satellite systems yield vital spillover benefits "
    "for weather forecasts and farming. Therefore, I argue that urgent social welfare must take priority, "
    "while steady funding continues for applied space programmes."
)

IW12: Dict[str, Any] = {
    "unitId": "IW12",
    "atomId": "atom:ielts:writing_iw12",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 12,
    "code": "IW12",
    "titleZh": "Task 2 十大高频母题底层逻辑核与高分学术词伙迁移网（告别空洞套话模板）",
    "subtitleZh": "用四大跨母题底层逻辑引擎（机会成本·外部性·阶层公平·身心认知）贯通十大高频考题，彻底铲除背诵套话",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.12"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么背了整整一百个话题题库，一遇到“冷门新题（如政府该不该资助极地科考/城市夜间照明限制）”还是大脑空白只能默写空洞套话？",
        "scenarioContextZh": "表面上看雅思大作文有教育、科技、环境、城市交通、医疗、老龄化、艺术、犯罪、媒体、全球化十大母题；但剥开外壳，95% 的考题在底层都只考**四个通用经济学与社会学逻辑引擎**！5.5 分考生背的是考官一见就降档的空洞套话（如泛泛宣称某议题引发社会广泛关注、凡事皆有利弊），7.5 分高手迁移的是底层逻辑核与高分学术词伙！",
        "contrastivePair": {
            "wrongSentence": "Nowadays, whether governments should fund public art galleries has attracted widespread public attention across modern society.",
            "wrongNoteZh": "把主语换成太空探索、自动驾驶、动物园照样能抄——零具体矛盾信息量，属于考官官方点名扣分的空洞背诵套话！",
            "rightSentence": "Allocating finite municipal revenue to public art galleries involves an unavoidable fiscal trade-off against frontline healthcare, yet accessible cultural spaces generate lasting civic cohesion.",
            "rightNoteZh": "直接调用“有限税收的财政机会成本（fiscal trade-off）vs 社会凝聚力正外部性（civic cohesion）”双逻辑核，精准且高级！",
        },
        "cognitiveInsightZh": "四大跨母题底层逻辑核：① 财政机会成本核（finite public funds -> opportunity cost / crowd out essential welfare，覆盖太空、艺术、奥运、基建）；② 外部性溢出核（negative externalities / positive spillover effects，贯通环境、交通、快时尚、旅游、公共卫生）；③ 社会公平与阶层流动核（socioeconomic disparities / digital divide / upward mobility，覆盖教育、科技、博物馆、住房、老龄化）；④ 认知深度与心理福祉核（sustained concentration / chronic burnout / social isolation，贯通短视频、远程办公、广告、职场）。",
        "entryQuickCheck": make_quick_check(
            "iw12_s1_qc",
            "考场突遇陌生新题：『Some people argue that governments should subsidise electric bicycles rather than building more underground lines.』如何瞬间调用跨母题逻辑核破题？",
            "调用机会成本与交通正外部性双引擎：对比地铁长周期造价与电单车短途接驳减排，论证两者应互补",
            [
                (
                    "先套写一句 Nowadays, whether to subsidise electric bicycles has attracted widespread public attention 的空泛背景句凑字数",
                    "套用零信息量的空洞背景套话，既浪费考场时间又未点明两类交通工具的财政与效率张力。",
                    "ielts:task2_cliche_template",
                ),
                (
                    "仅从个人日常骑行体验出发，声称自己上下班骑车遇到阴雨天气很不方便，以此全盘否定政府对电动单车的补贴政策",
                    "局限于个体阴雨天骑行不便的私人体验，缺乏市政财政投入产出比与短途减排正外部性视角。",
                    "ielts:task2_fake_anecdote",
                ),
                (
                    "不区分两类交通设施的建设周期与服务半径，只用空洞套话反复宣称地铁和电动单车对现代城市都重要、理应平均分钱",
                    "回避有限公共预算的资源配置优先级分析，流于空泛的“两者都重要”表面表态。",
                    "ielts:task2_cliche_template",
                ),
            ],
            "任何涉及政府花钱二选一的陌生题目，本质全是“有限预算的投入产出比、建设周期机会成本与受益人群覆盖面”之争！",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw12_sl1_fiscal_ext",
                "branchTag": "opportunity_externalities",
                "badge": "迁移引擎 1 & 2",
                "headlineZh": "财政机会成本（Opportunity Cost）与公共外部性（Externalities）：贯通政府拨款、环境、交通与健康",
                "explanationZh": "凡遇“政府该不该把钱花在 A（太空/艺术/大型赛事/古建）”→ 反方必抓 **财政挤出效应（crowds out urgent investment in underfunded hospitals and schools）**；正方必抓 **正外部性技术/经济溢出（generates spillover benefits / preventative dividends that reduce downstream fiscal burdens）**！凡遇“征税或限制某商业行为（碳税/糖税/拥堵费）”→ 必抓 **将负外部性内部化（internalise negative externalities such as pollution or obesity healthcare costs）**！",
                "formulaText": "Diverting finite tax revenue towards [X] carries a steep opportunity cost if it crowds out [Y]; conversely, [policy] internalises negative externalities.",
                "contrastivePair": {
                    "wrongSentence": "Spending money on bike lanes is good because bikes do not burn oil and save hospital money.",
                    "wrongNoteZh": "意思对但词汇停留在初中口语（spend money / good / save hospital money），LR 难以突破 6.0。",
                    "rightSentence": "Investing municipal funds in protected cycle networks yields preventative public-health dividends that ease downstream pressure on state healthcare budgets.",
                    "rightNoteZh": "同一套底层逻辑，换上 preventative public-health dividends 与 ease downstream pressure on...，立刻跃升 Band 8.0 学术质感！",
                },
                "microCheck": make_quick_check(
                    "iw12_s2_qc1",
                    "把『对高污染快时尚品牌征收环境税』用『外部性逻辑核』写出 Band 7.5 学术句，最地道的一项是？",
                    "Environmental levies on fast-fashion brands compel firms to internalise the ecological costs of landfill waste.",
                    [
                        (
                            "Nowadays, the rapid growth of fast-fashion shops has attracted widespread public attention and sparked heated discussion among consumers.",
                            "仅套用考场空洞背景引入模板，完全没有触及环境税如何通过成本机制约束企业污染排放。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "Fast-fashion companies sell too many cheap clothes every season, so charging them extra tax is helpful for rivers and nature.",
                            "词汇停留在口语大白话（too many cheap clothes / helpful for nature），缺乏负外部性内部化的经济学凝练度。",
                            "ielts:task2_topic_transfer",
                        ),
                        (
                            "There is no denying that taxing clothing factories brings both positive effects and negative drawbacks for modern shopping malls.",
                            "套用“不可否认既有利又有弊”的空泛句壳，未解释环境税倒逼企业承担填埋污染成本的运行机理。",
                            "ielts:task2_cliche_template",
                        ),
                    ],
                    "用 compel firms to internalise the ecological costs of...（迫使企业将填埋废弃物的生态成本内部化）一语中的，可无缝迁移至碳税、塑料税、糖税等各类监管母题！",
                ),
            },
            {
                "sliceId": "iw12_sl2_equity_mind",
                "branchTag": "equity_wellbeing",
                "badge": "迁移引擎 3 & 4",
                "headlineZh": "社会公平阶层流动（Social Equity）与认知心理福祉（Cognitive Well-being）：贯通教育、科技、媒体与老龄化",
                "explanationZh": "凡遇“教育免费/公立图书馆/农村宽带/博物馆免票/人工智能普及”→ 核心标尺永远是 **这会弥合还是拉大阶层鸿沟（bridge socioeconomic disparities vs widen the digital divide / entrench privilege）**！凡遇“短视频/远程办公/长工时/消费主义广告/城市绿地”→ 核心标尺永远是 **这会滋养深度专注与社区纽带，还是诱发注意力碎片化与孤立倦怠（erode sustained attention / foster civic cohesion / alleviate chronic burnout）**！",
                "formulaText": "Equitable access to [resource] bridges socioeconomic disparities and fosters upward mobility, whereas [hazard] fragments sustained cognitive focus.",
                "contrastivePair": {
                    "wrongSentence": "If all good schools charge high fees, poor children will fall behind and wealthy children will get the best jobs.",
                    "wrongNoteZh": "日常口语表达（poor children fall behind / get the best jobs），缺乏社会学凝练度。",
                    "rightSentence": "Restricting elite schooling to fee-paying families entrenches intergenerational inequality and blocks upward social mobility for talented pupils from disadvantaged backgrounds.",
                    "rightNoteZh": "entrenches intergenerational inequality（固化代际不平等）+ blocks upward social mobility（阻断向上社会流动），可迁移至各类教育公平与公共福利考题！",
                },
                "microCheck": make_quick_check(
                    "iw12_s2_qc2",
                    "将『公平与心理福祉双引擎』迁移至老龄化母题『政府应补贴社区老年大学与日间活动中心』，哪句论证最精准有力？",
                    "Subsidising local senior centres eases late-life isolation among poor pensioners and sustains cognitive vitality.",
                    [
                        (
                            "Retired people have nothing to do at home all day long, so giving them a room to play cards is a nice thing in modern society.",
                            "大白话口语（nothing to do / a nice thing）过于浅薄，未能提炼晚年社会孤立与认知健康的深层福祉。",
                            "ielts:task2_topic_transfer",
                        ),
                        (
                            "There is no denying that population ageing has attracted widespread public concern across both developed and developing nations today.",
                            "仅套用零信息量的空泛背景模板句，完全未解释政府补贴社区老年中心的公平与认知健康机制。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "From my own observation, many retired residents enjoy chatting with neighbours in community parks when the weather is warm.",
                            "停留在日常公园闲聊的表层观察，未能提炼出针对低收入长者缓解社会孤立与维系认知活力的财政补贴价值。",
                            "ielts:task2_fake_anecdote",
                        ),
                    ],
                    "同时调用“缓解低收入退休老人晚年孤立（公平+心理福祉）”与“维系认知活力（认知福祉）”双核词伙，庄重而温暖。",
                ),
            },
            {
                "sliceId": "iw12_sl3_anticliche",
                "branchTag": "cliche_eradication",
                "badge": "反模板手术核",
                "headlineZh": "铲除空洞背诵套话：用“名词化具体矛盾锚点”开启首段",
                "explanationZh": "雅思考官培训手册明确将空洞背诵套话（Memorised Formulaic Phrases）列为拉低 LR 与 CC 的减分项！请彻底戒掉“无论什么题目都能硬套的空壳背景句”（如 Nowadays, X has attracted widespread public attention / sparked a heated debate / There is no denying that X brings both pros and cons）。正确开篇法：**直接用具体现象的名词化短语作主语，点出真实政策或社会张力**！",
                "formulaText": "[Concrete nominalised trend, e.g. Rapid automation in logistics / Soaring metropolitan housing costs] has intensified public scrutiny of whether...",
                "contrastivePair": {
                    "wrongSentence": "Nowadays, the issue of remote working has attracted widespread public attention and sparked heated debate among citizens.",
                    "wrongNoteZh": "整句只是把 remote working 填进空洞背景句壳，零实质矛盾信息量，考官一眼识别出背诵模板腔！",
                    "rightSentence": "Widespread adoption of cloud collaboration tools has prompted employers to reconsider whether fixed office attendance remains necessary for knowledge workers.",
                    "rightNoteZh": "第一词就切入“云端协作工具普及”与“知识型员工是否仍需固定坐班”的具体张力，零废话、高密度！",
                },
                "microCheck": make_quick_check(
                    "iw12_s2_qc3",
                    "要为人口老龄化真题『法定退休年龄是否应当上调』写首段第一句背景引入，下列哪句彻底摆脱了空洞模板腔？",
                    "Rising life expectancy and shrinking workforces have forced governments to debate raising the retirement age.",
                    [
                        (
                            "Nowadays, the question of whether governments should raise the legal retirement age has attracted widespread public attention across society.",
                            "典型零信息量考场背诵背景模板：仅把题干设问塞进 has attracted widespread public attention 外壳，未点明人口或财政动因。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "There is no denying that changing the national retirement age brings both positive effects and negative drawbacks to modern citizens.",
                            "套用空泛的“不可否认既有利又有弊”句壳，无法展示驱动退休制度改革的预期寿命与劳动力结构张力。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "Throughout human history, working and retiring at an appropriate age has always played an important role in people's daily lives.",
                            "用“人类历史以来一直扮演重要角色”的空泛大帽子开篇，既缺乏现代养老金制度锚点又拖沓冗长。",
                            "ielts:task2_cliche_template",
                        ),
                    ],
                    "用“预期寿命延长叠加劳动力萎缩（Rising life expectancy and shrinking workforces）”直击退休改革的真实人口学动因，干脆利落！",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw12_bac_transfer",
            "title": "太空科研 vs 民生财政拨款：从“平铺纠结+逗号粘连”到“机会成本+正外部性”严谨首段",
            "promptContextZh": "真题靶向：Some people think governments should spend money exploring outer space, while others argue public funds should be used to solve urgent problems on Earth. To what extent do you agree?",
            "beforeLabel": "Band 5.5 平铺复述 + 逗号粘连 + 口语表态原稿",
            "draftBefore": _IW12_BEFORE,
            "afterLabel": "Band 7.5 名词化锚点 + 双核逻辑 + 清晰主次立场稿",
            "draftAfter": _IW12_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw12_sp1",
                    _IW12_BEFORE,
                    _IW12_AFTER,
                    "Nowadays, many people argue about whether government should spend public tax money on outer space research or on domestic welfare.",
                    "Growing budget pressures have intensified public scrutiny of how governments divide finite tax revenue between space research and domestic welfare.",
                    "LR + TR 名词化矛盾锚点开篇",
                    "以 Nowadays, many people argue about... 平铺直叙复述题干，缺乏引发财政争论的现实动因，且可数单数 government 无冠词裸奔。",
                    "以名词化财政动因 Growing budget pressures 领起，用 public scrutiny of 与 divide finite tax revenue 精准点破太空科研与国内民生的预算张力。",
                ),
                make_surgery_point(
                    "iw12_sp2",
                    _IW12_BEFORE,
                    _IW12_AFTER,
                    "Expensive space projects take away budget from busy public hospitals, however, satellites are very useful for weather forecasts and modern farming.",
                    "While costly space missions carry a steep opportunity cost for underfunded public hospitals, satellite systems yield vital spillover benefits for weather forecasts and farming.",
                    "TR + GRA 机会成本与溢出双核统合",
                    "take away budget / very useful 词汇停留在口语表层（且 budget 裸单数），中间用 , however, 直接拼接两个独立分句构成 Comma Splice 硬伤。",
                    "改用 While 主从复合句消解逗号粘连，保留公立医院与气象农业卫星同源场景，升级为 carry a steep opportunity cost 与 yield vital spillover benefits 双核对照。",
                ),
                make_surgery_point(
                    "iw12_sp3",
                    _IW12_BEFORE,
                    _IW12_AFTER,
                    "Therefore, I think government should put basic social welfare first, and still give some money to useful space programmes.",
                    "Therefore, I argue that urgent social welfare must take priority, while steady funding continues for applied space programmes.",
                    "TR + LR 显性主次立场落锤",
                    "put... first / still give some money to 口语化明显，government 再次裸单数，虽有主次意识但缺乏严谨的学术优先级与科研范畴界定。",
                    "严守首段末句 1:1 立场裁决对位，用 I argue that... must take priority 确立民生优先主立场，并以 applied space programmes 精准界定持续资助的应用型航天项目。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "divide finite tax revenue",
                    "zh": "分配有限的公共税收资金",
                    "exampleEn": "Municipal councils must carefully divide finite tax revenue between public transit upgrades and social housing.",
                    "exampleZh": "市政议会必须在公共交通升级与保障性住房之间审慎分配有限的公共税收资金。",
                },
                {
                    "phrase": "carry a steep opportunity cost",
                    "zh": "伴随着高昂的机会成本",
                    "exampleEn": "Extravagant sporting venues carry a steep opportunity cost when regional clinics lack basic diagnostic equipment.",
                    "exampleZh": "当地方诊所缺乏基础诊断设备时，兴建豪华体育场馆伴随着高昂的机会成本。",
                },
                {
                    "phrase": "yield vital spillover benefits",
                    "zh": "产生关键的正向技术或社会溢出效益",
                    "exampleEn": "Publicly funded university laboratories yield vital spillover benefits across regional healthcare and clean-energy industries.",
                    "exampleZh": "公费资助的高校实验室在区域医疗与清洁能源产业中产生了关键的正向溢出效益。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw12_s3_d1",
                "tierLabel": "locate",
                "branchTag": "cliche_eradication",
                "errorTags": ["ielts:task2_cliche_template"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "识别“零信息空壳背景模板”与“具体议题锚点开篇”",
                    "questions": [
                        make_mcq_question(
                            "iw12_s3_d1_q1",
                            "在正式学术大作文首段与结尾段中，下列哪一句完全摆脱了空洞背诵套话（Memorised Formulaic Openers），达到了 Band 7.5+ 学术语域？",
                            "Rapid advances in generative algorithms have forced universities to rethink how academic integrity is assessed.",
                            [
                                (
                                    "Nowadays, the rapid rise of artificial intelligence has attracted widespread public attention and sparked heated debate across society.",
                                    "考场极泛滥的空洞开篇套话组合，无论什么科技话题都能生搬硬套，未点明高校考核面临的具体冲击。",
                                    "ielts:task2_cliche_template",
                                ),
                                (
                                    "There is no denying that generative software brings both positive convenience and negative challenges to teachers and university students.",
                                    "套用“不可否认既有利又有弊”的泛化句壳，缺乏对学术诚信评估机制的具体问题锚定。",
                                    "ielts:task2_cliche_template",
                                ),
                                (
                                    "In a word, technology plays an increasingly important role in modern education, so teachers and students must make good use of it.",
                                    "以中式口语过渡词 In a word 搭配“扮演重要角色、应当善加利用”的空泛口号，毫无学术分析深度。",
                                    "ielts:task2_cliche_template",
                                ),
                            ],
                            "直接用“生成式算法快速发展迫使高校重构学术诚信考核方式”切入核心议题，其余三项全是零具体矛盾增量的考场背诵套话。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw12_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "opportunity_externalities",
                "errorTags": ["ielts:task2_cliche_template", "ielts:task2_topic_transfer"],
                "drill": make_spot_and_fix_choice(
                    "用“机会成本挤出效应”替换低幼口语（训练 1）",
                    "将巨额市政资金耗费在一次性庆典场馆上会挤占原本急需投向基层诊所与老旧管网改造的公共预算。",
                    [
                        "Lavish municipal spending on single-use festival venues",
                        "takes away lots of public money",
                        "urgently needed for primary-care clinics",
                        "and ageing water infrastructure.",
                    ],
                    1,
                    "crowds out vital public investment",
                    [
                        (
                            "sparks a heated debate about big money",
                            "不仅套用陈腐模板词 sparks a heated debate，而且与后文过去分词短语 urgently needed for... 语义脱节。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "crowd out vital public investment",
                            "主语核心词为不可数动名词/名词 spending，谓语动词漏加第三人称单数 -s 造成主谓不一致。",
                            "core:subject_verb_agreement",
                        ),
                        (
                            "makes local taxpayers feel upset about tax",
                            "滑向情绪抱怨表达，且末尾名词 tax 无法贴切承接后方定语 urgently needed for primary-care clinics。",
                            "ielts:task2_topic_transfer",
                        ),
                    ],
                    "Lavish municipal spending on single-use festival venues crowds out vital public investment urgently needed for primary-care clinics and ageing water infrastructure.",
                    "crowds out vital public investment（挤占关键公共投资）是经济学机会成本核最地道、穿透力最强的学术动词词伙！",
                    grammar_hint="将平淡口语表达“拿走大量公共资金”升格为能衔接后置定语 urgently needed for... 的单数经济学“挤出”动词词伙。",
                    error_tag="ielts:task2_topic_transfer",
                ),
            },
            {
                "drillId": "iw12_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "equity_wellbeing",
                "errorTags": ["ielts:task2_topic_transfer"],
                "drill": make_spot_and_fix_choice(
                    "植入“固化阶层差距”社会公平词伙（训练 2）",
                    "取消公立大学的助学金制度将会固化社会经济不平等，并将寒门优秀学子拒于高薪专业门外。",
                    [
                        "Abolishing state bursaries at public universities",
                        "would keep low-income children far behind",
                        "and exclude talented low-income applicants",
                        "from lucrative professional degrees.",
                    ],
                    1,
                    "would entrench socioeconomic disparities",
                    [
                        (
                            "would bring various impacts to modern families",
                            "表意模棱两可的空洞套话，与后半句明确批评“排斥寒门学子”的负面并列谓语逻辑失配。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "would widen the social harmony of citizens",
                            "widen（扩大）与 social harmony 搭配不当，且正向含义与后文 exclude... 完全冲突。",
                            "ielts:task2_topic_transfer",
                        ),
                        (
                            "would entrenches socioeconomic disparities",
                            "情态动词 would 后面必须接动词原形 entrench，误加 -es 违反基础助动词语法。",
                            "core:grammar_g01",
                        ),
                    ],
                    "Abolishing state bursaries at public universities would entrench socioeconomic disparities and exclude talented low-income applicants from lucrative professional degrees.",
                    "entrench socioeconomic disparities（固化社会经济差距）精准替代日常口语表达，可自然迁移至教育、医疗与数字鸿沟等高频母题！",
                    grammar_hint="情态助动词后接动词原形，将偏口语的表达替换为精准呈现『固化社会经济差距』的学术词伙。",
                    error_tag="ielts:task2_topic_transfer",
                    slot_index=3,
                ),
            },
            {
                "drillId": "iw12_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "opportunity_externalities",
                "errorTags": ["ielts:task2_topic_transfer"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "同一词伙跨三大母题迁移实操",
                    "questions": [
                        make_mcq_question(
                            "iw12_s3_d4_q1",
                            "高分词伙『yield preventative dividends that ease downstream fiscal burdens（产生预防性红利，从而减轻下游财政负担）』**不能**自然迁移到下列哪个话题论证中？",
                            "科技消费母题：论证智能手机厂商每年推出新款屏幕与摄像头升级为何能刺激年轻消费者的换机热情",
                            [
                                (
                                    "公共卫生母题：论证政府资助中小学营养午餐与免费疫苗接种为何比事后扩建重症病房更划算",
                                    "营养午餐与疫苗属于典型的上游健康预防投入，能直接减少未来医保重症支出的下游财政负担，高度契合该词伙。",
                                    "ielts:task2_topic_transfer",
                                ),
                                (
                                    "城市规划母题：论证修建社区慢跑绿道与自行车网为何能减少未来医保基金在慢性心血管病上的支出",
                                    "日常运动基建能预防慢性心血管疾病，从而减轻公立医疗体系的长期兜底财政压力，迁移自然贴切。",
                                    "ielts:task2_topic_transfer",
                                ),
                                (
                                    "犯罪治理母题：论证投资失学青少年职业技能培训为何能降低日后监狱系统与治安维稳的巨额财政开销",
                                    "前置职业教育投入能预防边缘青年滑向犯罪，大幅节省下游司法与监狱系统的公共财政开支，逻辑严丝合缝。",
                                    "ielts:task2_topic_transfer",
                                ),
                            ],
                            "“预防性公共投入减少下游财政兜底负担”横跨公共医疗、城市运动基建、青少年犯罪预防与防灾减排母题；而手机厂商升级硬件刺激商业换机属于私人商业营销，不涉及公共财政上游预防与下游兜底支出的转化逻辑。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw12_s3_d5",
                "tierLabel": "transform",
                "branchTag": "equity_wellbeing",
                "errorTags": ["ielts:task2_topic_transfer"],
                "drill": make_causal_chain(
                    "跨母题『数字基础设施普惠 → 弥合鸿沟与促进阶层流动』迁移链",
                    [
                        "将补贴光纤网络覆盖至偏远山村有助于弥合城乡数字鸿沟",
                        "使农村青年能够共享优质远程职业课程与全国线上就业市场",
                        "从而在不迫使家庭背井离乡的前提下激活向上社会流动",
                    ],
                    "Extending subsidised fibre-optic networks to remote villages helps [0] the urban-rural digital divide, enabling rural youth to access online vocational training and fostering upward social [1].",
                    ["bridge", "mobility"],
                    ["entrench", "isolation", "congestion"],
                ),
            },
            {
                "drillId": "iw12_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "cliche_eradication",
                "errorTags": ["ielts:task2_cliche_template"],
                "drill": make_spot_and_fix_choice(
                    "铲除结尾段口语过渡词与套话引子（训练 3）",
                    "总而言之，兼顾清洁能源研发与电网基础设施升级才是保障国家长期能源供应的最务实途径。",
                    [
                        "In a nutshell, as the old saying goes,",
                        "balancing clean energy research with power-grid upgrades",
                        "offers the most practical way",
                        "to secure long-term national energy supplies.",
                    ],
                    0,
                    "In conclusion,",
                    [
                        (
                            "Last but not least, to sum up briefly,",
                            "Last but not least 仅用于列举最后一项分论点，误用于全文结尾段总结且叠加 to sum up 造成冗余。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "As everybody in modern society knows today,",
                            "套用空泛的“众所周知”口语背景句壳，无法承担收束全文论证的结论段路标功能。",
                            "ielts:task2_cliche_template",
                        ),
                        (
                            "In conclude,",
                            "词性错误：介词 In 后面必须接名词 conclusion，不能接动词原形 conclude！",
                            "core:grammar_g01",
                        ),
                    ],
                    "In conclusion, balancing clean energy research with power-grid upgrades offers the most practical way to secure long-term national energy supplies.",
                    "雅思大作文结尾段永远用最干净、零表演痕迹的 In conclusion, 或 Ultimately,，彻底戒断口语总结词与泛化谚语引子！",
                    grammar_hint="剔除句首非正式口头禅与生硬套用的谚语引子，换回最标准简洁的学术结尾过渡词。",
                    error_tag="ielts:task2_cliche_template",
                ),
            },
            {
                "drillId": "iw12_s3_d7",
                "tierLabel": "transform",
                "branchTag": "opportunity_externalities",
                "errorTags": ["ielts:task2_topic_transfer"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "负外部性“内部化”核心学术动词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Progressive carbon pricing forces heavy industrial polluters to ____ the environmental costs previously shifted onto surrounding communities.",
                    "answers": [["internalise", "bear", "absorb"]],
                    "explanation": "internalise / bear / absorb the environmental costs（将此前转嫁给周边社区的环境成本内部化/承担下来）是环境与税收类母题的王牌学术搭配（注意英式拼写 internalise）。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw12_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "cliche_eradication",
                "errorTags": ["ielts:task2_cliche_template", "ielts:task2_topic_transfer"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "title": "零模板“机会成本核”主题句主动汉译英",
                    "zhPrompt": "在豪华体育场馆上耗费有限的公共资金会挤占对医疗卫生和基础教育至关重要的财政投入。（严禁使用 double-edged sword / every coin 等套话）",
                    "scene": "公共财政分配与机会成本母题",
                    "keySkeleton": "Spending finite public funds on luxury stadiums crowds out vital investment in healthcare and basic education.",
                    "hintKeywords": ["finite public funds", "crowds out", "vital investment", "healthcare", "education"],
                    "requiredPatterns": ["public", "healthcare"],
                    "acceptableAnswers": [
                        "Spending finite public funds on luxury stadiums crowds out vital investment in healthcare and basic education.",
                        "Allocating finite public revenue to luxury sports venues crowds out essential investment in healthcare and primary education.",
                    ],
                    "naturalRef": "Spending finite public funds on luxury stadiums crowds out vital investment in healthcare and basic education.",
                    "formalRef": "Diverting finite fiscal resources towards prestige sporting venues crowds out indispensable investment in frontline healthcare and foundational schooling.",
                    "pitfallTip": "动名词短语 Spending / Allocating / Diverting... 作整句主语时，谓语动词必须用第三人称单数 crowds out！",
                    "errorTag": "ielts:task2_topic_transfer",
                },
            },
            {
                "drillId": "iw12_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "equity_wellbeing",
                "errorTags": ["ielts:task2_topic_transfer"],
                "drill": make_dictogloss(
                    "Task 2 跨母题『教育公平·阶层流动·外部性溢出』高分词伙段复原",
                    "v10:iw12:dictogloss:early_childhood",
                    "v10:iw12:dictogloss:early_childhood#p2",
                    "body1",
                    "向学龄前儿童普及公费幼儿教育能有效弥合社会经济差距，防止贫困在代际间固化。当双职工家庭获得平价托育服务时，母亲群体便能重返职场而无需牺牲职业发展。此外，早期读写与社交引导能产生显著的长期正向溢出效应，不仅提升青少年学业完成率，还能减轻国家未来在社会救助上的财政负担。",
                    "Providing universal state-funded preschool education helps bridge socioeconomic disparities and prevents poverty from becoming entrenched across generations. When working families gain access to affordable childcare, mothers can rejoin the workforce without forfeiting career progression. Furthermore, early literacy and social mentoring generate substantial positive spillover effects, lifting secondary graduation rates while easing downstream fiscal burdens on public welfare.",
                    [
                        ("bridge socioeconomic disparities", "collocation", "弥合社会经济差距"),
                        ("entrenched across generations", "collocation", "在代际间固化"),
                        ("affordable childcare", "collocation", "平价可负担的托育服务"),
                        ("forfeiting career progression", "collocation", "牺牲职业晋升发展"),
                        ("Furthermore", "cohesion", "此外"),
                        ("positive spillover effects", "collocation", "正向溢出效应"),
                        ("secondary graduation rates", "collocation", "中学学业完成率"),
                        ("downstream fiscal burdens", "collocation", "下游/未来的财政负担"),
                    ],
                    read_seconds=70,
                ),
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw12_1",
                "cardType": "rule",
                "ruleTitleZh": "四大跨母题底层逻辑引擎（机会成本·外部性·阶层公平·身心认知）",
                "coreFormula": "政府花钱→finite funds / opportunity cost / crowd out | 环保交通健康→internalise externalities / preventative dividends | 教育科技→bridge disparities / upward mobility | 媒体职场→sustained focus / civic cohesion",
                "pitfallSummaryZh": "不要按表面题材死背一百篇范文！先识别题目底层的资源冲突类型，直接调用四大引擎词伙结合题目具体场景展开机制。",
                "remediationRoute": {
                    "unitId": "IW12",
                    "atomId": "atom:ielts:writing_iw12",
                    "stageIndex": 2,
                    "sliceId": "iw12_sl1_fiscal_ext",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW12&stage=2",
                    "labelZh": "回看 IW12 四大底层逻辑核与太空拨款手术卡",
                },
                "variants": [
                    make_variant(
                        "iw12_dep1_v1",
                        "当遇到『政府应将资金优先用于保护濒危野生动物，还是优先改善人类贫困医疗』这一考题时，最精准匹配的底层逻辑核与学术词伙是？",
                        "财政机会成本与生态溢出核：探讨有限税收的民生挤出效应，并指出保护关键物种维系授粉与水源生态链对人类生存的长远正外部性",
                        [
                            (
                                "直接照搬事先背熟的数字娱乐碎片化现成段落，仅把其中的电子设备与注意力名词生硬替换成濒危野生动物保护议题",
                                "生搬硬套毫不相干的认知注意力段落会导致严重偏题（memorised irrelevant script），TR 直接跌入 4–5 分。",
                                "ielts:task2_cliche_template",
                            ),
                            (
                                "全文只用每句开头带 Firstly, Secondly, Finally 的空壳排比句反复强调野生动物很珍贵而且患病贫困人口也很需要帮助",
                                "空有机械连接词外壳却无机会成本与生态链传导机制，论证停留在表层同义复述。",
                                "ielts:task2_causal_chain",
                            ),
                            (
                                "仅从个人周末参观城市动物园的日常游览感受出发，凭直观主观好恶断言所有濒危物种究竟是否值得国家公共财政投入",
                                "局限于个人参观动物园的主观好恶，完全偏离生物多样性保护与公共预算配置的宏观议题。",
                                "ielts:task2_fake_anecdote",
                            ),
                        ],
                        "看透“有限公共预算在眼前民生与长远生态底座之间的资源配置权衡”，任何二选一财政题都能瞬间写出高分机制！",
                        example_sentence="Conserving keystone habitats safeguards pollination systems that underpin long-term food security.",
                        example_zh="保护关键物种栖息地能够维系支撑长期粮食安全的授粉生态系统。",
                    ),
                    make_variant(
                        "iw12_dep1_v2",
                        "高分社会学词伙『bridge socioeconomic disparities and foster upward social mobility』最适合迁移到下列哪组跨母题场景中？",
                        "教育母题如免费公立大学与农村数字课堂、科技母题如普惠高速宽带普及、以及文化母题如公立博物馆免门票开放",
                        [
                            (
                                "媒介与心理母题：探讨短视频自动连播功能为何容易导致职场上班族出现晚间睡眠剥夺与日常专注力分散",
                                "核心矛盾在于算法高频刺激诱发的认知专注力受损，而非弱势群体阶层跃迁，生套阶层流动词伙会偏离论证靶心。",
                                "ielts:task2_topic_transfer",
                            ),
                            (
                                "交通与环境母题：探讨市政部门对工作日早晚高峰驶入市中心的私家车征收拥堵排污费是否合理",
                                "核心机制是通过价格杠杆将尾气与拥堵负外部性内部化，而非消除代际贫困或促进社会阶层向上流动。",
                                "ielts:task2_topic_transfer",
                            ),
                            (
                                "教育统计折线图小作文：客观汇报过去二十年间三个国家高等教育毛入学率百分比的变化趋势与城乡差异",
                                "Task 1 统计图表报告严禁掺入促进社会阶层流动等主观议论文价值评判，必须保持纯客观数据特征归纳！",
                                "ielts:task1_overview",
                            ),
                        ],
                        "凡是探讨“某项公共资源（教育、网络、文化场馆、医疗）是否应该向全民低门槛/免费开放”，社会公平与向上流动引擎百发百中！",
                        example_sentence="Universal access to public libraries helps bridge socioeconomic disparities in early childhood literacy.",
                        example_zh="全民普惠的公共图书馆服务有助于弥合儿童早期读写能力上的社会经济差距。",
                    ),
                    make_variant(
                        "iw12_dep1_v3",
                        "在探讨『短视频算法推荐与持续弹窗通知对现代人的影响』时，调用『认知与心理福祉核』最地道的学术表达是？",
                        "Constant algorithmic alerts fragment sustained focus and erode users' capacity for deep reading.",
                        [
                            (
                                "Watching short mobile videos late at night makes young students feel tired in class and waste lots of study time.",
                                "词汇停留在日常口语表层（feel tired / waste lots of time），未能揭示算法高频刺激割裂持续专注力的认知机制。",
                                "ielts:task2_topic_transfer",
                            ),
                            (
                                "There is no denying that short-video platforms have attracted widespread public attention among young mobile users today.",
                                "整句仅套用空洞套话碎片（attracted widespread public attention），未触及任何注意力与深度阅读退化机制。",
                                "ielts:task2_cliche_template",
                            ),
                            (
                                "Short-video applications should be strictly prohibited nationwide so that all young citizens spend their evenings reading academic books.",
                                "跳过媒介对注意力影响的客观机制分析，直接滑向脱离现实的全面禁令与绝对化臆断。",
                                "ielts:task2_position",
                            ),
                        ],
                        "fragment sustained focus（割裂持续专注力）+ erode capacity for deep reading（侵蚀深度阅读能力）精准命中数字媒介与注意力母题！",
                        example_sentence="Algorithmic notifications fragment sustained cognitive concentration among adolescent learners.",
                        example_zh="算法推送通知割裂了青少年学习者持续的认知专注力。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw12_2",
                "cardType": "rule",
                "ruleTitleZh": "空洞背诵套话清零铁律（名词化矛盾锚点开篇法）",
                "coreFormula": "戒除空壳背景模板（Nowadays, X has attracted widespread attention / sparked heated debate / brings both pros and cons）→ 改用 [具体趋势名词短语] + has intensified public scrutiny of whether...",
                "pitfallSummaryZh": "考官每天批改数十份卷子，首段第一行见到零具体矛盾信息量的空壳背景句就会启动“审视背诵套话”模式；零废话直入具体政策张力才显真功底！",
                "remediationRoute": {
                    "unitId": "IW12",
                    "atomId": "atom:ielts:writing_iw12",
                    "stageIndex": 2,
                    "sliceId": "iw12_sl3_anticliche",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW12&stage=2",
                    "labelZh": "回看 IW12 反模板手术与名词化具体开篇切片",
                },
                "variants": [
                    make_variant(
                        "iw12_dep2_v1",
                        "下列四个大作文首段第一句中，哪一句会被雅思考官判定为高质量『Topic-Anchored Opening（紧扣议题的名词化开篇）』而非空洞背诵套话？",
                        "Soaring urban housing costs have intensified debate over whether cities should cap residential rents.",
                        [
                            (
                                "Nowadays, the issue of rising urban housing prices has attracted widespread public attention and sparked heated debate among citizens.",
                                "典型的零信息量双套话开篇（attracted widespread public attention + sparked heated debate），未能点出租金管制这一具体政策博弈。",
                                "ielts:task2_cliche_template",
                            ),
                            (
                                "There is no denying that affordable housing plays an increasingly important role in people's daily lives in modern society.",
                                "套用“不可否认……扮演越来越重要的角色”空泛常识句壳，没有任何房价飙升与政策干预的矛盾张力。",
                                "ielts:task2_cliche_template",
                            ),
                            (
                                "Throughout human history, having a comfortable house to live in has always been a basic requirement for every family.",
                                "从“人类历史以来住房一直是基本需求”扯起的空洞宏大铺垫，既拖沓又与现代市政租金上限争议脱节。",
                                "ielts:task2_cliche_template",
                            ),
                        ],
                        "首词即锁定“城市飙升的居住成本（Soaring urban housing costs）”与“市政是否应设租金上限（cap residential rents）”的核心政策博弈。",
                        example_sentence="Soaring metropolitan housing costs have intensified public scrutiny of municipal rent-control policies.",
                        example_zh="大都市飙升的住房成本引发了公众对市政租金管制政策的密切审视。",
                    ),
                    make_variant(
                        "iw12_dep2_v2",
                        "想表达『某项新技术既带来效率红利，也伴随隐私风险』时，如何彻底戒掉陈腐比喻 'is a double-edged sword'？",
                        "Biometric payment systems speed up retail checkouts while raising serious data-privacy concerns.",
                        [
                            (
                                "There is no denying that biometric payment technology is a double-edged sword with both good pros and bad cons.",
                                "直接照搬陈腐比喻 double-edged sword 并叠加口语词 good pros and bad cons，未点明结账效率与隐私风险两项实质内容。",
                                "ielts:task2_cliche_template",
                            ),
                            (
                                "Nowadays, using biometric cameras in retail supermarkets has attracted widespread public attention across modern cities.",
                                "退回空洞的“引发广泛关注”背景套话，完全丢失了原句想表达的“效率红利与隐私风险并存”双面张力。",
                                "ielts:task2_cliche_template",
                            ),
                            (
                                "Biometric payment cameras bring some convenient advantages and also cause some bad problems for daily shoppers.",
                                "词汇笼统单薄（convenient advantages / bad problems），未能具象化为“加快结账速度”与“引发数据隐私担忧”。",
                                "ielts:task2_causal_chain",
                            ),
                        ],
                        "直接把“剑的两刃”说破为具体的两面实质内容（speed up retail checkouts while raising serious data-privacy concerns），清晰度与词汇分双丰收！",
                        example_sentence="Biometric payment terminals accelerate checkout speeds while raising serious data-privacy concerns.",
                        example_zh="生物识别支付终端在加快结账速度的同时也引发了严峻的数据隐私担忧。",
                    ),
                    make_variant(
                        "iw12_dep2_v3",
                        "在大作文结尾段首词的选择上，下列哪一组最符合 Band 7.5+ 严谨学术写作规范？",
                        "In conclusion, / Ultimately, / Taken together,",
                        [
                            (
                                "In a nutshell, / Long story short, / Last but not least,",
                                "In a nutshell 与 Long story short 偏非正式口语；Last but not least 用于列举最后一点而非总结全文！",
                                "ielts:task2_cliche_template",
                            ),
                            (
                                "In conclude, / To summed up, / As a conclusion,",
                                "三项全有语法词性或搭配硬伤（应为 In conclusion / To sum up）。",
                                "core:grammar_g01",
                            ),
                            (
                                "In a word, / As the old saying goes, / All in a word,",
                                "In a word 属于中式口语直译误用，且结尾强套泛化谚语引子会破坏学术议论文的庄重收束感。",
                                "ielts:task2_cliche_template",
                            ),
                        ],
                        "越是结尾收官越要简洁克制：In conclusion, 或 Ultimately, 稳重自然，把考官注意力完全留给你的核心观点升华句。",
                        example_sentence="Ultimately, pairing carbon taxation with clean-transit subsidies offers the most equitable path forward.",
                        example_zh="归根结底，将碳税与清洁公交补贴相结合提供了最公平的前进路径。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IW13: 雅思写作 60 分钟配速战略与交卷前 180 秒五大语法硬伤排雷闭环
# =============================================================================

_IW13_BEFORE = (
    "Firstly, there are many rural student lack computer at home. Secondly, the number of online university "
    "courses have increased rapidly, however, village internet speed remains very slow. Moreover, without "
    "stable broadband, digital education cannot help poor region."
)

_IW13_AFTER = (
    "Many rural students still lack reliable computers at home, limiting their participation in virtual "
    "classrooms. Although the number of online degree courses has grown rapidly, village broadband speeds "
    "often remain too slow; consequently, this infrastructure gap stops online learning from benefiting "
    "low-income regions."
)

IW13: Dict[str, Any] = {
    "unitId": "IW13",
    "atomId": "atom:ielts:writing_iw13",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 13,
    "code": "IW13",
    "titleZh": "雅思写作 60 分钟配速战略与交卷前 180 秒五大语法硬伤排雷闭环",
    "subtitleZh": "锁死 20m+40m（5m 骨架+32m 成文+3m 排雷）考场铁律，用指代衔接替代报数连接词并清零五大 GRA 硬伤",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L6.7"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么平时练习句型很漂亮，一上 60 分钟真考场却小作文超时到 30 分钟、大作文慌乱堆满 Firstly/Secondly 且满纸低级语法漏刺？",
        "scenarioContextZh": "考场崩盘三大元凶：① 不知大作文占写作总分整整 **2/3 权重**，在小作文抠细节耗时 30 分钟导致大作文烂尾；② 句句开头机械刷 Firstly, Secondly, Moreover, Furthermore，被 CC 评分标准精准定性为『mechanical cohesion（6 分封顶）』；③ 交卷前不留 180 秒做定向语法排雷，满篇 There be 双谓语、however 逗号粘连和裸奔可数单数名词，导致 GRA 无法满足 Band 7『frequent error-free sentences（多数句子无任何语法错误）』的硬门槛！",
        "contrastivePair": {
            "wrongSentence": "Firstly, there are many graduate cannot find job, however, university enrolment keeps rising.",
            "wrongNoteZh": "短短一句集齐 4 大考场硬伤：机械报数 Firstly + There are... cannot 双谓语 + 裸单数 graduate/job + however 逗号粘连！",
            "rightSentence": "Many recent graduates struggle to secure stable employment; however, university enrolment continues to expand.",
            "rightNoteZh": "砍掉冗余 There are 与机械报数词，补齐复数 graduates，用分号 + however 规范衔接，全句 100% 零瑕疵！",
        },
        "cognitiveInsightZh": "考场冲 7 三大闭环：① 配速铁律 `20m Task 1 + 40m Task 2`（大作文严守 `5m 四行逻辑骨架 → 32m 专注输出 275 词 → 3m 倒序语法排雷`）；② 隐形衔接升级：用 `This + 抽象总结名词（This fiscal bottleneck / Such short-sightedness）` 替代句首机械报数词；③ 交卷前 180 秒按五指清单逐句扫雷（双谓语 / 逗号粘连 / 裸单数 / 远距主谓一致 / 从句残片）！",
        "entryQuickCheck": make_quick_check(
            "iw13_s1_qc",
            "雅思写作 60 分钟考场时间管理：为什么无论小作文图表多复杂，到第 20 分钟必须果断收尾转入大作文（或开场先用 40 分钟写完大作文）？",
            "Task 2 占写作总分三分之二双倍权重，一旦因超时未写完跌至 5 分，小作文写得再好总分也会被重度拖累",
            [
                (
                    "因为按试卷先后顺序花三十分钟把 Task 1 图表每个细微波动写尽，能给考官留下严谨印象从而自动拉高大作文分数",
                    "Task 1 与 Task 2 按各自四维标准独立评分后按 1:3 与 2:3 折算，小作文超时挤压大作文只会导致高权重篇章重度失分。",
                    "ielts:task2_pacing",
                ),
                (
                    "因为小作文只统计单词总数量完全不看内容质量，随便把试卷题干重复抄满一百五十个单词就能稳稳保底拿到七分",
                    "照抄试卷题干词句在字数统计时会被考官直接剔除扣除，且缺乏 Overview 与准确对比会跌至 4–5 分。",
                    "ielts:task1_overview",
                ),
                (
                    "因为大作文评分只看文章篇幅是否超过四百词，只要在最后阶段快速凑满超长字数就能掩盖审题偏差与语法错误",
                    "Task 2 官方最低字数线为 250 词（实战 270–295 词最理想），盲目追求超长字数无法弥补逻辑跑偏与高频语法硬伤。",
                    "ielts:task2_pacing",
                ),
            ],
            "Task 2 权重是 Task 1 的两倍（2/3 vs 1/3），严守 40 分钟大作文完整预算（含 5 分钟提纲与 3 分钟排雷）是考场保 7 争 7.5 的生死线！",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw13_sl1_pacing",
                "branchTag": "pacing_skeleton",
                "badge": "考场战略 1",
                "headlineZh": "40 分钟大作文黄金切分：5m 四行骨架 + 32m 精悍成文（270–295 词）+ 3m 外科排雷",
                "explanationZh": "很多考生一拿到卷子第 1 秒就狂敲键盘，写到第二段一半发现两个分论点重叠或跑题，删掉重写直接崩盘！前 **5 分钟**绝不动笔写正文，在草稿区列出 4 行英文关键词骨架：① 题型契约与总立场；② Body 1 中心词 + 机制链；③ Body 2 中心词 + 机制链/实证；④ 核心替换词伙。正文控制在 **270–295 词**黄金甜区——写 380 词不仅挤占检查时间，更会让语法错误率翻倍！",
                "formulaText": "Task 1: 20m (3m plan + 15m write 165w + 2m check) | Task 2: 40m (5m 4-line skeleton + 32m write 280w + 3m 5-point audit).",
                "contrastivePair": {
                    "wrongSentence": "Plan: 0 min. Draft: 40 min rushing 390 words with repeated ideas and 18 unchecked grammar slips.",
                    "wrongNoteZh": "零提纲盲写 390 词流水账，车轱辘重复加上 18 处未检查的低级语法刺，TR 与 GRA 双双卡死 5.5。",
                    "rightSentence": "Plan: five minutes locking stance and two distinct causal chains. Draft: thirty-two minutes crafting 280 tight words. Audit: three minutes eliminating five grammar traps.",
                    "rightNoteZh": "5 分钟锁死审题与双段机制不返工，280 词字字推进，最后 180 秒清零低级硬伤，四维均衡冲上 7.5！",
                },
                "microCheck": make_quick_check(
                    "iw13_s2_qc1",
                    "在大作文开篇前花 5 分钟列四行英文提纲（Skeleton Plan），最核心的考场防灾价值是什么？",
                    "动笔前锁死审题契约并确保两段机制互不重叠，彻底杜绝写到一半删改重来的时间灾难",
                    [
                        (
                            "可以把四行英文提纲原封不动保留在正式答题框最上方交给考官审阅，考官会额外奖励零点五分的卷面整洁分",
                            "正式答题框内只应保留完整成文段落，残留草稿提纲碎片反而会破坏篇章连贯与格式规范（CC 扣分）。",
                            "ielts:task2_pacing",
                        ),
                        (
                            "用前五分钟在草稿纸上先把中文三百字全文逐字默写一遍，然后再花三十五分钟把中文逐字硬译成中式英语",
                            "先写中文全文再逐字硬译是制造中式双谓语与语序硬伤的最大元凶，5 分钟只列英文核心机制词伙！",
                            "ielts:task2_pacing",
                        ),
                        (
                            "用前五分钟集中默写事先背熟的通用开篇背景套话与结尾口号，试图靠固定模板句壳填满首尾两段字数",
                            "背诵空洞套话无法替代针对具体题干的因果机制设计，提纲时间应花在锁定两段独立分论点与核心词伙上。",
                            "ielts:task2_cliche_template",
                        ),
                    ],
                    "5 分钟骨架专治“边想边写导致跑题、两段同义重复、写到第 25 分钟推倒重来”三大考场致命事故（绝对不要先写中文全文再直译！）。",
                ),
            },
            {
                "sliceId": "iw13_sl2_cohesion",
                "branchTag": "referential_cohesion",
                "badge": "考场战略 2",
                "headlineZh": "CC 7.5 隐形衔接术：用『This/Such + 抽象总结名词』替代机械报数连接词",
                "explanationZh": "打开 6 分考生的作文，十句话有八句以 Firstly, Secondly, Thirdly, Moreover, Furthermore, In addition 开头——官方评分标准直接点名这叫『overuses cohesive devices / mechanical cohesion（上限 6 分）』！Band 7.5+ 的母语级衔接靠的是**指示代词回指（This / These / Such + 概括上句核心机制的抽象名词）**：上句讲政府砍掉公交补贴导致票价飙升，下句直接写 `This fare escalation forces low-income commuters...`，不靠一个机械连接词却粘得像钢铁一样紧！",
                "formulaText": "Sentence 1: [Concrete mechanism]. -> Sentence 2: This / Such [summary noun: bottleneck / distortion / disparity / safeguard] [next effect].",
                "contrastivePair": {
                    "wrongSentence": "Firstly, factories dump chemicals. Secondly, rivers become toxic. Moreover, fishes die. Furthermore, fishermen lose jobs.",
                    "wrongNoteZh": "四连发机械路标词把一段话切成了电报碎片，句子内部毫无语义咬合，CC 典型 5.5–6.0。",
                    "rightSentence": "Unregulated factories discharge untreated chemicals into local waterways. This toxic contamination decimates aquatic ecosystems, stripping riverside fishing communities of their primary livelihood.",
                    "rightNoteZh": "用 This toxic contamination 无缝吞并上句结果并推向下游渔民生计，零机械报数词，行云流水！",
                },
                "microCheck": make_quick_check(
                    "iw13_s2_qc2",
                    "上句写完：『Many tech companies expect employees to answer work messages late at night.』若用 Band 7.5『This/Such + 总结名词』自然衔接下句，最地道的是？",
                    "Such constant digital intrusion erodes evening rest and accelerates burnout among salaried staff.",
                    [
                        (
                            "Secondly, and furthermore, in addition to this, answering night messages makes workers feel very tired every morning.",
                            "句首连叠三个同义递进连接词（Secondly / furthermore / in addition）属于典型机械过度衔接。",
                            "ielts:task2_cohesion_mechanical",
                        ),
                        (
                            "Firstly, bosses love sending messages. Secondly, workers hate messages. Thirdly, mobile phones ring very loudly.",
                            "三句全靠序数词硬凑电报短句，完全缺失句际语义回指与心理倦怠机制推进。",
                            "ielts:task2_cohesion_mechanical",
                        ),
                        (
                            "This is very bad because it is not good for employees who want to sleep nicely in their bedrooms every night.",
                            "裸用代词 This is very bad 指代松散且与 is not good 同义循环，词汇与衔接均停留在 5 分水平。",
                            "ielts:task2_cohesion_mechanical",
                        ),
                    ],
                    "用 Such constant digital intrusion（这种持续的数字侵扰）精准概括上句“深夜回工作消息”的本质并直接作下句主语，衔接自然高级。",
                ),
            },
            {
                "sliceId": "iw13_sl3_gra_audit",
                "branchTag": "gra_180s_audit",
                "badge": "考场战略 3",
                "headlineZh": "交卷前 180 秒五指排雷清单：专杀让 GRA 跌回 6.0 的五大高频语法刺",
                "explanationZh": "Band 7 GRA 不要求每句都是超长倒装句，但死卡一条：**frequent error-free sentences（高频出现完全无错的句子）**！最后 3 分钟不要改大结构，严格按五指清单从尾段倒着往回扫：① **There be 双谓语**（There are many people think -> 删 There are 或改 thinking）；② **however 逗号粘连**（`, however,` -> `; however,`）；③ **可数单数裸奔**（Student needs book -> Students need books）；④ **远距主谓一致**（The proportion of elderly citizens have -> has）；⑤ **从句独立成残片**（`. Because / . Which` -> 并入主句或改 This is because）！",
                "formulaText": "180s Audit: [1] No 'There be + V' | [2] '; however,' | [3] Plural general countables | [4] Head-noun S-V agreement | [5] Zero '. Because' fragments.",
                "contrastivePair": {
                    "wrongSentence": "The proportion of young child who watch tablet screens before bed have risen, however, parent rarely set time limit.",
                    "wrongNoteZh": "一句连爆 4 雷：young child 裸单数、The proportion... have 远距主谓错配、, however, 逗号粘连、parent / time limit 裸单数！",
                    "rightSentence": "The proportion of young children watching tablet screens before bed has risen; however, parents rarely enforce strict time limits.",
                    "rightNoteZh": "五指清单逐一扫过：复数泛指 children / parents / limits + 核心主语 proportion 配单数 has + 分号配 however！",
                },
                "microCheck": make_quick_check(
                    "iw13_s2_qc3",
                    "交卷前最后 90 秒扫视自己的结尾句，发现以下四个草稿句。哪一句是 **100% Error-Free（零语法与标点硬伤）** 的 Band 7.5 成品句？",
                    "The rising cost of childcare has deterred mothers from full-time work; therefore, subsidies are vital.",
                    [
                        (
                            "There are many qualified mother cannot return to full-time job, therefore, state subsidy is essential.",
                            "一句连犯 There are... cannot 双谓语、mother/job/subsidy 可数单数裸奔与 therefore 逗号粘连三项大忌。",
                            "core:double_verb",
                        ),
                        (
                            "The rising cost of childcare facilities in big cities have deterred mothers. Because nurseries charge high fees.",
                            "前半句核心单数主语 cost 误配复数助动词 have，后半句把 Because 从句单独断成了无主句残片。",
                            "core:subject_verb_agreement",
                        ),
                        (
                            "Qualified mother need affordable nursery, however, municipal budget rarely prioritises early childcare today.",
                            "mother / nursery / budget 三个可数单数全部无冠词裸奔，且中间 `, however,` 构成逗号粘连硬伤。",
                            "core:comma_splice",
                        ),
                    ],
                    "核心单数主语 The rising cost 配单数助动词 has，复数泛指 mothers 无裸单数，且两个完整独立分句中间严格使用分号 `; therefore,` 衔接！",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw13_bac_audit",
            "title": "考场最后 180 秒实战排雷：从“机械报数+四大语法硬伤”到零瑕疵学术段",
            "promptContextZh": "场景还原：距离收卷仅剩 3 分钟，考生对数字教育公平主体段执行“去机械连接词 + 五指语法排雷”闪电精修。",
            "beforeLabel": "Band 5.5 机械报数 + 四处硬伤未检草稿",
            "draftBefore": _IW13_BEFORE,
            "afterLabel": "Band 7.5 指代粘连 + 零语法瑕疵定稿",
            "draftAfter": _IW13_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw13_sp1",
                    _IW13_BEFORE,
                    _IW13_AFTER,
                    "Firstly, there are many rural student lack computer at home.",
                    "Many rural students still lack reliable computers at home, limiting their participation in virtual classrooms.",
                    "GRA + CC 清零双谓语与裸单数",
                    "句首机械报数 Firstly，且犯了中式英语头号死穴 there are... lack 双谓语，同时可数名词 student / computer 均裸奔漏加复数！",
                    "果断砍掉 Firstly 与冗余 there are，直接以复数泛指 Many rural students 作主语配谓语 lack reliable computers，后接分词状语补充结果。",
                ),
                make_surgery_point(
                    "iw13_sp2",
                    _IW13_BEFORE,
                    _IW13_AFTER,
                    "Secondly, the number of online university courses have increased rapidly, however, village internet speed remains very slow.",
                    "Although the number of online degree courses has grown rapidly, village broadband speeds often remain too slow;",
                    "GRA 远距主谓一致与断粘连",
                    "继续机械报数 Secondly；主语核心词 the number（单数）被复数宾语 courses 迷惑误配了 have；且中间用 , however, 造成逗号粘连。",
                    "删去 Secondly 改用 Although 从属连词统合对比，将远距谓语校准为单数 has grown，句尾用分号衔接最终推论。",
                ),
                make_surgery_point(
                    "iw13_sp3",
                    _IW13_BEFORE,
                    _IW13_AFTER,
                    "Moreover, without stable broadband, digital education cannot help poor region.",
                    "consequently, this infrastructure gap stops online learning from benefiting low-income regions.",
                    "CC + GRA 抽象回指与复数收官",
                    "第三句又刷 Moreover 形成三连机械路标，且句末可数单数名词 poor region 再次无冠词裸奔。",
                    "在分号后用 this infrastructure gap（这一基础设施缺口）精准回指前文缺电脑与宽带慢，句末泛指名词校准为复数 low-income regions。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "this infrastructure gap stops",
                    "zh": "这一基础设施缺口阻碍了……（总结名词回指衔接）",
                    "exampleEn": "Rural clinics lack diagnostic scanners, and this infrastructure gap stops doctors from detecting illnesses early.",
                    "exampleZh": "农村诊所缺乏诊断扫描仪，而这一基础设施缺口阻碍了医生对疾病的早期筛查。",
                },
                {
                    "phrase": "limiting their participation in",
                    "zh": "从而限制了他们在……中的参与度（现在分词结果状语）",
                    "exampleEn": "Steep club fees exclude low-income adolescents, limiting their participation in organised team sports.",
                    "exampleZh": "高昂的俱乐部费用将低收入青少年拒之门外，限制了他们在有组织团体运动中的参与度。",
                },
                {
                    "phrase": "benefiting low-income regions",
                    "zh": "惠及低收入欠发达地区（注意 benefit 及物用法与单辅音 t）",
                    "exampleEn": "High-speed rail freight lowers logistics expenses, directly benefiting low-income regions inland.",
                    "exampleZh": "高铁货运降低了物流开支，直接惠及内陆低收入地区。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw13_s3_d1",
                "tierLabel": "locate",
                "branchTag": "pacing_skeleton",
                "errorTags": ["ielts:task2_pacing"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "60 分钟考场危机决策与配速纪律",
                    "questions": [
                        make_mcq_question(
                            "iw13_s3_d1_q1",
                            "假设你按顺序先写小作文（Task 1），抬头看计时器已经过去 **20 分钟**，小作文已写满 155 词且包含首段、Overall 和两段主要对比，但图表角落还有两个次要年份小数字没写进去。此时最正确的考场决策是？",
                            "立刻干净收束当前句，果断切入 Task 2 开始 5 分钟提纲规划，死守大作文 40 分钟生命线",
                            [
                                (
                                    "继续花十二分钟把角落里每一个细枝末节的小数字全部补进小作文写到两百四十词，哪怕大作文只剩二十八分钟也无所谓",
                                    "Task 1 本就不要求穷举次要细节数字，超时十二分钟会直接导致占总分 2/3 的大作文烂尾崩盘。",
                                    "ielts:task2_pacing",
                                ),
                                (
                                    "担心漏掉两个次要年份会影响全面性，于是推翻已经写好的段落结构大幅重写分组对比并再耗费十五分钟",
                                    "考场推翻重构已达标的 155 词小作文会严重透支大作文预算，导致全卷无法按时收尾。",
                                    "ielts:task2_pacing",
                                ),
                                (
                                    "省掉大作文前五分钟提纲规划与末尾三分钟语法检查，全程边想边写冲刺四百词长篇幅以求字数优势",
                                    "零提纲盲目赶长篇幅加零语法排雷会同时诱发论点重复偏离与高频低级语法硬伤，总分反而受损。",
                                    "ielts:task2_pacing",
                                ),
                            ],
                            "Task 1 评分准则本来就要求『select and report the main features（筛选核心特征而非穷举每一个琐碎数字）』！已满 155 词且有清晰 Overall 即已锁住基本盘，死保占分 2/3 的 Task 2 才是铁律。",
                        )
                    ],
                },
            },
            {
                "drillId": "iw13_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "gra_180s_audit",
                "errorTags": ["core:double_verb", "core:articles_uncountable"],
                "drill": make_spot_and_fix_choice(
                    "180 秒排雷一：剿灭 There be 双谓语与裸单数（训练 1）",
                    "在许多快速扩张的大都市，有大量年轻上班族每年都面临高昂的通勤费用压力。",
                    [
                        "Across many rapidly expanding metropolises,",
                        "there are numerous young commuter face",
                        "steep transport expenses",
                        "each year.",
                    ],
                    1,
                    "numerous young commuters confront",
                    [
                        (
                            "there are numerous young commuters confront",
                            "虽然补了复数 -s，但系动词 are 与实义谓语 confront 依然构成致命的 There be 双谓语碰撞！",
                            "core:double_verb",
                        ),
                        (
                            "numerous young commuter confronts",
                            "量词 numerous（众多）后面必须接可数名词复数 commuters，严禁接单数 commuter。",
                            "core:articles_uncountable",
                        ),
                        (
                            "there is numerous young commuters facing",
                            "后方名词核心词 commuters 为复数，系动词误用单数 there is 造成主谓数冲突。",
                            "core:subject_verb_agreement",
                        ),
                    ],
                    "Across many rapidly expanding metropolises, numerous young commuters confront steep transport expenses each year.",
                    "排雷第一刀：看到自己写了 There are... 后面又紧跟动词原形，最干脆的高分改法就是直接删掉冗余的 There are，让复数名词短语直接作主语！",
                    grammar_hint="检查第二段是否同时犯了『存在句系动词 + 限定实义动词双谓语』与『数量形容词后接可数单数』两处高频硬伤。",
                    error_tag="core:double_verb",
                ),
            },
            {
                "drillId": "iw13_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "referential_cohesion",
                "errorTags": ["ielts:task2_cohesion_mechanical"],
                "drill": make_spot_and_fix_choice(
                    "用『This + 总结名词』替换机械报数路标（训练 2）",
                    "许多中学为追求升学率而大幅削减实验课与艺术课。这种应试导向的课表窄化扼杀了青少年的动手创造力与跨学科好奇心。",
                    [
                        "Many secondary schools slash laboratory and arts hours to chase exam rankings.",
                        "Secondly, moreover, and in addition to this,",
                        "stifles adolescents' hands-on creativity",
                        "and interdisciplinary curiosity.",
                    ],
                    1,
                    "This exam-driven curriculum narrowing",
                    [
                        (
                            "Furthermore, therefore, and besides,",
                            "连堆三个机械连接副词却没有给出主语名词，导致后方第三人称单数谓语 stifles 彻底悬空无主语！",
                            "core:grammar_g01",
                        ),
                        (
                            "This is very bad and",
                            "指代模糊（This is very bad 口语泛指），既无总结名词概括度，又极度拉低词汇与衔接评分。",
                            "ielts:task2_cohesion_mechanical",
                        ),
                        (
                            "These exam-driven curriculum narrowings",
                            "指示代词为复数 These，与后方第三人称单数谓语动词 stifles 主谓数严重冲突。",
                            "core:subject_verb_agreement",
                        ),
                    ],
                    "Many secondary schools slash laboratory and arts hours to chase exam rankings. This exam-driven curriculum narrowing stifles adolescents' hands-on creativity and interdisciplinary curiosity.",
                    "用 This exam-driven curriculum narrowing（这种应试导向的课表窄化）既充当第二句主语配单数谓语 stifles，又实现了零机械连接词的高阶语义粘连！",
                    grammar_hint="后方直接出现了第三人称单数谓语动词 stifles，请选用能精准回指上句现象的单数『指示代词 + 抽象总结名词』主语。",
                    error_tag="ielts:task2_cohesion_mechanical",
                    slot_index=3,
                ),
            },
            {
                "drillId": "iw13_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "gra_180s_audit",
                "errorTags": ["core:subject_verb_agreement", "core:comma_splice"],
                "drill": make_spot_and_fix_choice(
                    "180 秒排雷二：远距主谓一致与分号断粘连（训练 3）",
                    "选择终身租房而非贷款买房的年轻毕业生比例显著上升；因此，市政住房法规亟需加强长期租约权益保障。",
                    [
                        "The percentage of young university graduates choosing lifelong rental housing",
                        "have climbed markedly, therefore,",
                        "municipal housing codes must strengthen",
                        "long-term tenancy protections.",
                    ],
                    1,
                    "has climbed markedly; therefore,",
                    [
                        (
                            "have climbed markedly; therefore,",
                            "虽然修好了分号标点，但误被介词宾语 graduates 迷惑，未将谓语与真正单数核心主语 The percentage 对齐！",
                            "core:subject_verb_agreement",
                        ),
                        (
                            "has climbed markedly, therefore,",
                            "虽然修好了单数助动词 has，但独立分句连接副词 therefore 前方依旧保留逗号，未消除 Comma Splice！",
                            "core:comma_splice",
                        ),
                        (
                            "climbing markedly; therefore,",
                            "把限定谓语动词改成了现在分词 climbing，导致分号前的主句彻底失去谓语沦为残片。",
                            "core:sentence_fragment",
                        ),
                    ],
                    "The percentage of young university graduates choosing lifelong rental housing has climbed markedly; therefore, municipal housing codes must strengthen long-term tenancy protections.",
                    "一箭双雕排雷：越过长定语 of young university graduates choosing... 找到真正单数主语核 The percentage 配 has；同时把 `, therefore,` 升级为 `; therefore,`！",
                    grammar_hint="这段同时藏着两颗高频地雷：① 跨长介词短语的真正单数主语核需要单数还是复数助动词？② 连接副词前方切分独立分句该用什么标点？",
                    error_tag="core:subject_verb_agreement",
                ),
            },
            {
                "drillId": "iw13_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "gra_180s_audit",
                "errorTags": ["core:articles_uncountable"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "180 秒排雷三：可数单数裸奔 vs 不可数误加复数",
                    "questions": [
                        make_mcq_question(
                            "iw13_s3_d5_q1",
                            "交卷前扫描名词词形：下列四句中，哪一句既**没有可数名词单数无冠词裸奔**，也**没有给不可数名词乱加复数 -s**？",
                            "Modern scientific equipment and reliable funding enable young scientists to test new hypotheses.",
                            [
                                (
                                    "Modern scientific equipments and reliable research fundings enable young scientist to test innovative hypothesis.",
                                    "不可数名词 equipment / funding 误加了复数 -s，而可数名词 scientist / hypothesis 却无冠词单数裸奔！",
                                    "core:articles_uncountable",
                                ),
                                (
                                    "Child who reads printed book every evening acquires richer vocabulary than teenager addicted to mobile game.",
                                    "Child / book / vocabulary / teenager / game 五处可数单数全部缺失冠词或未改复数泛指，属典型中式裸奔句。",
                                    "core:articles_uncountable",
                                ),
                                (
                                    "Governments should provide practical advices and updated informations to university graduate seeking overseas job.",
                                    "核心不可数名词 advice 与 information 严禁加 -s，同时可数名词 graduate 与 job 漏了复数或冠词。",
                                    "core:articles_uncountable",
                                ),
                            ],
                            "equipment / funding（以及 advice / information / research / evidence）均为经典不可数名词禁加 -s；而泛指一类人或可数事物（scientists / hypotheses）一律使用复数泛指最安全！",
                        )
                    ],
                },
            },
            {
                "drillId": "iw13_s3_d6",
                "tierLabel": "transform",
                "branchTag": "referential_cohesion",
                "errorTags": ["ielts:task2_cohesion_mechanical"],
                "drill": make_causal_chain(
                    "高分隐形衔接『具体政策失灵 → Such + 总结名词回指 → 分号因果闭环』",
                    [
                        "缺乏配套公交建设而单纯提高燃油税往往只会加重远郊工薪族的通勤负担",
                        "这种短视的财政惩罚措施不仅无法真正减少高峰车流",
                        "反而会加剧低收入社区的生活成本危机",
                    ],
                    "Raising fuel duties without expanding suburban bus routes merely penalises outer-district workers. Such fiscal [0] fails to curb peak traffic; instead, it [1] living-cost pressures on low-income households.",
                    ["mismanagement", "exacerbates"],
                    ["generosity", "alleviates", "Firstly"],
                ),
            },
            {
                "drillId": "iw13_s3_d7",
                "tierLabel": "transform",
                "branchTag": "referential_cohesion",
                "errorTags": ["ielts:task2_cohesion_mechanical"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "总结名词回指衔接指示限定词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Suburban neighbourhoods often lack affordable nurseries and flexible after-school care. ____ institutional gap forces many skilled mothers out of full-time careers.",
                    "answers": [["This", "Such"]],
                    "explanation": "句首用单数指示限定词 This institutional gap（这一制度缺口）回指上句托育配套缺失，是替代 Moreover / Therefore 机械堆砌的 CC 7.5 标志手法。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw13_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "gra_180s_audit",
                "errorTags": ["core:double_verb", "core:comma_splice"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "终极 180 秒实战综合排雷（清零双谓语）",
                    "zhIntent": "在大城市中心，仍有许多老旧公寓楼缺乏无障碍电梯，这严重限制了行动不便长者的日常户外社交。",
                    "segments": [
                        "In many metropolitan centres,",
                        "there are numerous ageing apartment blocks lack",
                        "step-free lift access,",
                        "severely restricting daily outdoor socialising for elderly residents.",
                    ],
                    "flawedSegmentIndex": 1,
                    "grammarHint": "检查第二段是否把存在句系动词与后方实义动词直接撞在一起构成了双谓语硬伤，将其精简为干净的主谓结构。",
                    "fixMode": "input",
                    "acceptedFixes": [
                        "numerous ageing apartment blocks still lack",
                        "numerous ageing apartment blocks lack",
                        "many ageing apartment blocks lack",
                    ],
                    "correctedFullSentence": "In many metropolitan centres, numerous ageing apartment blocks still lack step-free lift access, severely restricting daily outdoor socialising for elderly residents.",
                    "explanationZh": "直接删去冗余的 there are，让复数主语 numerous ageing apartment blocks 直接统领谓语动词 lack，瞬间收获干净漂亮的 Error-Free 复杂句！",
                    "errorTag": "core:double_verb",
                },
            },
            {
                "drillId": "iw13_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "referential_cohesion",
                "errorTags": ["ielts:task2_cohesion_mechanical", "core:comma_splice"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "零机械报数词 + 零语法硬伤冲 7.5 闭环主体段（80–120 词）",
                    "taskType": "task2_body",
                    "prompt": "Write one polished 80 to 120 word Task 2 body paragraph arguing that governments should invest in preventative public healthcare (such as free health screenings and community fitness facilities) rather than spending medical budgets solely on hospital treatment. Do NOT start sentences with mechanical numbering ('Firstly', 'Secondly', 'Thirdly'); instead, use at least one 'This/Such + summary noun' cohesive link and run the 5-point grammar audit so every sentence is error-free.",
                    "mustUse": ["preventative", "consequently"],
                    "minWords": 80,
                    "maxWords": 120,
                    "modelParagraph": "Channelling public health budgets towards preventative programmes yields far greater societal returns than relying exclusively on acute hospital treatment. Free community screenings for hypertension and diabetes detect chronic conditions at reversible early stages, sparing patients severe complications while saving public hospitals costly emergency surgeries. This proactive approach becomes even more effective when municipalities pair clinical check-ups with accessible neighbourhood fitness facilities that curb sedentary lifestyles. Consequently, shifting fiscal priority upstream protects population well-being and safeguards the long-term stability of national healthcare systems.",
                    "checklist": [
                        "全段零 Firstly / Secondly / Thirdly 机械报数开头，至少成功使用 1 处 This/Such + 抽象总结名词回指衔接",
                        "执行五指排雷：零 There be 双谓语、零 `, however/therefore,` 逗号粘连、零单独成句的 `. Because` 残片",
                        "复数可数泛指（patients / surgeries / facilities）与不可数名词使用准确，远距主谓一致 100% 匹配",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw13_1",
                "cardType": "rule",
                "ruleTitleZh": "雅思写作 60 分钟配速铁律与隐形指代衔接（This/Such + 总结名词）",
                "coreFormula": "配速：20m Task 1 + 40m Task 2（5m 四行骨架 + 32m 写 280 词 + 3m 排雷）| 衔接：用 This [summary noun] 替代句句 Firstly/Secondly/Moreover",
                "pitfallSummaryZh": "Task 2 占总分 2/3，绝不允许被小作文挤占时间！句句开头刷序数词与 Moreover 会触发 CC『mechanical cohesion（6 分封顶）』。",
                "remediationRoute": {
                    "unitId": "IW13",
                    "atomId": "atom:ielts:writing_iw13",
                    "stageIndex": 2,
                    "sliceId": "iw13_sl2_cohesion",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW13&stage=2",
                    "labelZh": "回看 IW13 60 分钟配速与隐形指代衔接切片",
                },
                "variants": [
                    make_variant(
                        "iw13_dep1_v1",
                        "在大作文 40 分钟分配方案『5 分钟四行骨架 + 32 分钟正文（270–295 词）+ 3 分钟语法排雷』中，为什么坚决反对盲目追求写 380–420 词超长篇幅？",
                        "超 300 词无额外加分，反而会吞噬排雷时间并导致同义车轱辘重复与未检语法失误激增",
                        [
                            (
                                "因为雅思大作文一旦超过三百词就会触发篇幅冗长扣分项，超出字数越多在任务回应维度被扣减的分数就越多",
                                "雅思写作只有最低字数线（Task 2 >= 250 词），并无超字数直接扣分规定；控在 280 词左右是为了最大化逻辑密度与语法准确率。",
                                "ielts:task2_pacing",
                            ),
                            (
                                "因为阅卷考官通常只批改大作文前两百八十个单词，超出部分的结尾段内容在评分时会被直接忽略不计",
                                "考官必须完整通读全文直至最后一句；反对盲目写超长篇幅是因为仓促赶字数会导致低级语法失误率激增。",
                                "ielts:task2_pacing",
                            ),
                            (
                                "因为只要把总字数控制在两百六十词左右，即便不列提纲导致两段分论点同义重复也能稳拿连贯性高分",
                                "精悍字数必须建立在 5 分钟提纲锁定的双段独立机制之上，论点同义车轱辘重复同样会在 TR 与 CC 受罚。",
                                "ielts:task2_pacing",
                            ),
                        ],
                        "考场高分的本质是『高信息密度 + 高无错句比例』：280 词精悍成文留出 3 分钟清零 5 处语法刺，远胜 400 词粗糙流水账！",
                        example_sentence="Focused planning prevents mid-essay tangents and preserves vital time for grammatical proofreading.",
                        example_zh="专注的提纲规划能防止行文中途跑偏，并为语法校对保留宝贵时间。",
                    ),
                    make_variant(
                        "iw13_dep1_v2",
                        "上句为：『Outdated zoning laws separate residential suburbs far from commercial employment districts.』下列哪句续写展现了 Band 7.5+ 的『总结名词回指衔接（Referential Cohesion）』？",
                        "This spatial mismatch forces commuters into long daily car trips across congested highways.",
                        [
                            (
                                "Secondly, moreover, and furthermore, people have to drive cars for two hours every morning to reach offices.",
                                "三个机械连接词叠加滥用，暴露人工模板痕迹，正是 CC 6 分描述的 faulty or mechanical cohesion。",
                                "ielts:task2_cohesion_mechanical",
                            ),
                            (
                                "Firstly, suburbs have houses. Secondly, city centres have offices. Thirdly, cars burn petrol on urban roads.",
                                "碎句机械报数罗列，句与句之间完全缺乏深层指代与逻辑粘合。",
                                "ielts:task2_cohesion_mechanical",
                            ),
                            (
                                "It is very bad because it makes drivers angry when they sit in traffic jams every Monday morning to work.",
                                "代词 it 指代含混（没有明确先行单数名词），且 is bad / makes angry 词汇过于低幼。",
                                "ielts:task2_cohesion_mechanical",
                            ),
                        ],
                        "This spatial mismatch（这种职住空间错配）两个词就把上一整句城市规划病灶浓缩命名并无缝推向通勤后果，考官一眼识别高分功底！",
                        example_sentence="This spatial mismatch forces commuters into lengthy daily car journeys across congested highways.",
                        example_zh="这种空间错配迫使通勤者每天在拥堵的高速公路上进行漫长的驾车奔波。",
                    ),
                    make_variant(
                        "iw13_dep1_v3",
                        "当大作文与小作文发生时间冲突时，记住两者的官方计分权重比是？",
                        "Task 2 占写作总分三分之二，Task 1 仅占三分之一，任何情况下都须优先保障大作文 40 分钟成文与收尾",
                        [
                            (
                                "Task 1 和 Task 2 各占整整百分之五十，所以应该花三十五分钟把小作文每个小数点抄完，留二十五分钟随便写写大作文",
                                "权重认知错误！小作文仅占 1/3，超时挤压大作文是考场最亏本的买卖。",
                                "ielts:task2_pacing",
                            ),
                            (
                                "Task 1 占写作总分的三分之二而大作文仅占三分之一，因此应当优先花四十分钟精修图表细节、只留二十分钟写大作文",
                                "把大小作文的官方 1/3 与 2/3 计分权重彻底颠倒！大作文才是占总分三分之二的决胜篇章。",
                                "ielts:task2_pacing",
                            ),
                            (
                                "小作文仅作为热身参考题不设最低字数门槛，只需用五分钟写两句话概括图表即可把五十五分钟全部留给大作文",
                                "Task 1 仍占总分 1/3 权重，若仅写两句话严重不足 150 词且缺失主体对比，同样会把写作总分大幅拉低！",
                                "ielts:task2_pacing",
                            ),
                        ],
                        "20 分钟锁定小作文基本盘（1/3 权重），40 分钟全力打赢大作文决胜局（2/3 权重），是所有高分考生的铁律。",
                        example_sentence="Allocating forty full minutes to Task 2 protects the essay carrying two-thirds of the total band score.",
                        example_zh="为大作文留足整整四十分钟能够稳稳保住占总分三分之二权重的核心篇章。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw13_2",
                "cardType": "rule",
                "ruleTitleZh": "交卷前 180 秒五指语法排雷清单（冲击 GRA 7.0+ 高无错句率）",
                "coreFormula": "① 砍 There be + 实义动词双谓语 | ② `, however/therefore,` 改分号 `;` | ③ 可数泛指全改复数 + 不可数禁加 -s | ④ 远距主语核对齐单复数 | ⑤ 消灭 `. Because` 残片",
                "pitfallSummaryZh": "中国考生 GRA 卡在 6.0 绝大多数不是因为“从句不够高级”，而是每两句就漏出一个双谓语、逗号粘连或裸单数，破坏了 error-free sentences 比例！",
                "remediationRoute": {
                    "unitId": "IW13",
                    "atomId": "atom:ielts:writing_iw13",
                    "stageIndex": 2,
                    "sliceId": "iw13_sl3_gra_audit",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW13&stage=2",
                    "labelZh": "回看 IW13 交卷前 180 秒五指语法排雷卡",
                },
                "variants": [
                    make_variant(
                        "iw13_dep2_v1",
                        "用五指排雷清单逐一扫描下列四句，哪一句达到了 Band 7.5 要求的 **100% Error-Free** 标准？",
                        "The number of elderly villagers living alone has risen; consequently, mobile clinics are vital.",
                        [
                            (
                                "There are many elderly citizen live alone in rural village, consequently, mobile medical clinic is indispensable.",
                                "连中三枪：There are... live 双谓语 + citizen / village / clinic 裸单数 + `, consequently,` 逗号粘连！",
                                "core:double_verb",
                            ),
                            (
                                "The number of elderly citizens living alone in rural villages have risen markedly; consequently, mobile clinics are vital.",
                                "远距主谓一致翻车：真正的主语核心词是单数 The number（不是 villages），助动词误用了复数 have！",
                                "core:subject_verb_agreement",
                            ),
                            (
                                "The number of elderly citizens living alone has risen markedly. Because young workers migrate to coastal cities.",
                                "第二句把无主句支撑的 Because 从句独立加句号断成句子残片（Sentence Fragment）。",
                                "core:sentence_fragment",
                            ),
                        ],
                        "单数主语核 The number 配 has risen + 复数泛指 villagers / clinics + 分号配 consequently，五项指标全部满分过关！",
                        example_sentence="The number of elderly citizens living alone has risen markedly; consequently, mobile clinics have become indispensable.",
                        example_zh="独居老年公民的数量显著上升；因此，流动医疗诊所已变得不可或缺。",
                    ),
                    make_variant(
                        "iw13_dep2_v2",
                        "在最后 180 秒检查名词词形时，如果看到自己写了泛指句子 'Student needs experienced teacher to give useful advices.'，正确的三处闪电修复是？",
                        "可数泛指统一改为复数 Students need experienced teachers，并删掉不可数名词 advice 尾部的 -s",
                        [
                            (
                                "保留泛指单数 Student 和 teacher 原样不变，只给词组前面补上不定冠词写成 a useful advices",
                                "既保留了两个无冠词裸奔的可数单数名词，又忽视了不可数名词 advice 既不能加 a 也不能加词尾 -s。",
                                "core:articles_uncountable",
                            ),
                            (
                                "在句首额外加上 There are student needs experienced teacher，让整句话看起来句型结构更加复杂高级",
                                "非但没修好裸单数与 advices，反而额外制造了致命的 There are... needs 双谓语事故！",
                                "core:double_verb",
                            ),
                            (
                                "将所有名词一律统一改为复数词尾以求对称，写成 Students need experienced teachers to give useful advices",
                                "虽然修好了可数名词复数泛指，但误给不可数名词 advice 保留了错误的复数词尾 -s。",
                                "core:articles_uncountable",
                            ),
                        ],
                        "议论文表达普遍规律时，『可数名词一律用复数泛指（Students / teachers），高频不可数名词（advice / information / equipment / research / evidence / funding）死守零复数』是最稳铁律！",
                        example_sentence="University students need experienced mentors who can offer practical career advice.",
                        example_zh="大学生需要能够提供实用职业建议的资深导师。",
                    ),
                    make_variant(
                        "iw13_dep2_v3",
                        "当你在检查中发现两个完整主谓句之间写了 `, however,` 或 `, therefore,` 时，最省时、零风险的 2 秒钟原位修复动作是？",
                        "直接把连接副词前方的逗号改成英文分号，写成 `; however,` 或 `; therefore,`，无需重写整句结构",
                        [
                            (
                                "把连接副词前后的两个逗号全部删掉变成没有任何标点的连写长句，让阅卷考官自己根据意思断句",
                                "删掉标点会变成更严重的无标点融合句（Fused / Run-on Sentence），扣分更重！",
                                "core:comma_splice",
                            ),
                            (
                                "在第一分句句首再补一个从属连词 Although，凑成 Although..., however,... 的中式对称呼应句",
                                "从属连词 Although 后面跟主句时不能再靠逗号粘连副词 however，否则既杂糅又缺合法主从边界。",
                                "core:grammar_g01",
                            ),
                            (
                                "把副词 however 直接原地替换成介词 despite，同时保持后面带限定谓语动词的完整主谓句原封不动",
                                "介词 despite 后不能直接跟完整主谓分句，强换只会制造新的词性语法错误。",
                                "core:verb_valency",
                            ),
                        ],
                        "英文分号 `;` 拥有与句号同等的断句效力，又能保留前后两句紧密的转折/因果张力，是考场 2 秒钟消灭 Comma Splice 的神器！",
                        example_sentence="Public libraries provide free digital access; therefore, municipal councils must safeguard their budgets.",
                        example_zh="公共图书馆提供免费的数字资源接入；因此，市政议会必须保障其预算。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


UNITS: List[Dict[str, Any]] = [
    IW07,
    IW08,
    IW09,
    IW10,
    IW11,
    IW12,
    IW13,
]
