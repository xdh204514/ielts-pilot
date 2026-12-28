#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.4c 0-Token Merger for `scripts/resources/build/v83_sentence_builder_source.json`.

Exports existing 60 items (6 groups) verbatim from `web/public/packs/v8/sentence_builder.json`
(or existing `v83_sentence_builder_source.json` if already upgraded), appends the 2 new V8.4c
groups (20 items: `sb_modals_valency` linked to G10/G11, `sb_cond_compare` linked to G12),
verifies dual-reference regex self-matching & Automattic Harper (0 errors), and saves
`scripts/resources/build/v83_sentence_builder_source.json` as the single source of truth.
"""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parents[3]
LIVE_PACK_PATH = ROOT / "web" / "public" / "packs" / "v8" / "sentence_builder.json"
SOURCE_OUT_PATH = ROOT / "scripts" / "resources" / "build" / "v83_sentence_builder_source.json"
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"

SELF_GEN_SOURCE = {
    "origin": "self_generated",
    "license": "CC BY-SA 4.0",
    "attribution": "IELTS Pilot Project (self_generated; aligned with CEFR-J Grammar Profile)",
}

NEW_GROUPS: List[Dict[str, Any]] = [
    {
        "groupId": "sb_modals_valency",
        "title": "非谓语与动词配价实战",
        "subtitle": "打通 G10–G11：单句单谓语、doing vs to do、动词及物/不及物铁律",
        "linkedSpineIds": ["G10", "G11"],
    },
    {
        "groupId": "sb_cond_compare",
        "title": "情态推测、虚拟假设与强调倒装",
        "subtitle": "打通 G12：礼貌情态软化、过去推测、三档条件句与高亮倒装",
        "linkedSpineIds": ["G12"],
    },
]

NEW_ITEMS: List[Dict[str, Any]] = [
    # ==================== Group 7: sb_modals_valency (10 items, G10 / G11) ====================
    {
        "itemId": "sb_modals_valency_01",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G11",
        "topicTag": "work_economy",
        "level": "B1",
        "scene": "团队评审 · 礼貌提议替代方案",
        "zhPrompt": "她建议提前预订会议室，以免大家排队等候。",
        "keySkeleton": "suggest doing / avoid doing",
        "hintKeywords": ["suggest", "book", "meeting room", "avoid"],
        "requiredPatterns": [
            r"\bsuggest(?:s|ed|ing)?\s+(?:booking|reserving|that\s+\w+\s+(?:should\s+)?(?:book|reserve))\b",
            r"\bavoid(?:s|ed|ing)?\s+waiting\b|\bprevent\s+.*waiting\b",
        ],
        "naturalRef": "She suggested booking the meeting room early to avoid waiting in line.",
        "formalRef": "She suggested reserving the conference room in advance to avoid waiting.",
        "pitfallTip": "suggest 和 avoid 后接动作一律用 doing，绝不能写成 suggest to book 或 avoid to wait。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_02",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G10",
        "topicTag": "health",
        "level": "B1",
        "scene": "日常习惯 · 动名词作主语",
        "zhPrompt": "每天快走三十分钟有助于在不伤膝盖的情况下改善睡眠。",
        "keySkeleton": "Doing ... helps ... without doing",
        "hintKeywords": ["walking", "sleep", "without", "knees"],
        "requiredPatterns": [
            r"\b(?:walking|taking\s+a\s+brisk\s+walk)\b",
            r"\b(?:helps?|improves?)\b",
            r"\bwithout\s+[a-z]+ing\b",
        ],
        "naturalRef": "Walking briskly for thirty minutes daily helps improve sleep without hurting your knees.",
        "formalRef": "Walking briskly for thirty minutes each day improves sleep quality without straining the knees.",
        "pitfallTip": "动作作主语必须用动名词 Walking（单数谓语 helps/improves），且介词 without 后只能接 doing。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_03",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G10",
        "topicTag": "education",
        "level": "B2",
        "scene": "文档说明 · 过去分词作句首状语",
        "zhPrompt": "由于用通俗易懂的语言写成，这本指南能帮助初学者迅速上手。",
        "keySkeleton": "Written in ..., the guide helps ...",
        "hintKeywords": ["written", "plain language", "guide", "beginners"],
        "requiredPatterns": [
            r"\bwritten\s+in\b",
            r"\b(?:guide|handbook|manual)\b",
            r"\b(?:helps?|enables?)\s+beginners\b",
        ],
        "naturalRef": "Written in plain language, this guide helps beginners get started quickly.",
        "formalRef": "Written in accessible language, this handbook enables beginners to get started rapidly.",
        "pitfallTip": "指南是“被写”而非主动去写，句首分词必须用过去分词 Written 与主语 guide 保持被动逻辑一致。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_04",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G11",
        "topicTag": "work_economy",
        "level": "B1",
        "scene": "职场政策 · allow / enable sb to do",
        "zhPrompt": "弹性办公制度让员工能够更好地平衡家庭与工作。",
        "keySkeleton": "allow / enable sb to do",
        "hintKeywords": ["flexible", "allow", "employees", "balance"],
        "requiredPatterns": [
            r"\b(?:allow(?:s|ed|ing)?|enable(?:s|d|ing)?)\s+(?:employees|staff|workers)\s+to\s+balance\b",
            r"\bfamily\b",
        ],
        "naturalRef": "Flexible hours allow employees to balance family life and work more easily.",
        "formalRef": "Flexible working arrangements enable staff to balance family responsibilities and professional duties.",
        "pitfallTip": "allow / enable 接人时构成三节结构 allow sb to do，切忌漏掉 to 或写成 allow balance。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_05",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G11",
        "topicTag": "technology",
        "level": "B1",
        "scene": "软件故障排查 · remember / try 配价区分",
        "zhPrompt": "如果网页卡住了，试着清理浏览器缓存并记得先保存草稿。",
        "keySkeleton": "try doing / remember to do",
        "hintKeywords": ["try", "clear", "remember", "draft"],
        "requiredPatterns": [
            r"\btry\s+(?:clearing|refreshing|deleting)\b",
            r"\bremember\s+to\s+save\b",
        ],
        "naturalRef": "If the page freezes, try clearing your browser cache and remember to save your draft first.",
        "formalRef": "Should the page become unresponsive, try clearing the browser cache and remember to save your draft beforehand.",
        "pitfallTip": "try doing 表“换个方法试试看效果”，remember to do 表“记得去做还没做的事”，切勿混用。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_06",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G11",
        "topicTag": "work_economy",
        "level": "A2",
        "scene": "会议纪要 · 及物与不及物介词避坑",
        "zhPrompt": "我们在早会上讨论了新版方案，并在中午前回复了所有客户邮件。",
        "keySkeleton": "discuss sth / reply to sth",
        "hintKeywords": ["discuss", "plan", "reply to", "emails"],
        "requiredPatterns": [
            r"\bdiscuss(?:ed|ing)?\s+(?:the\s+)?(?:(?:new|revised|updated)\s+)?(?:plan|proposal)\b",
            r"\brepl(?:y|ied|ying)\s+to\b",
        ],
        "naturalRef": "We discussed the new plan at the morning meeting and replied to all client emails before noon.",
        "formalRef": "We discussed the revised proposal during the morning briefing and replied to every client message prior to noon.",
        "pitfallTip": "discuss 是及物动词，绝不加 about；reply 是不及物动词，接对象必加介词 to。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_07",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G11",
        "topicTag": "society_culture",
        "level": "B1",
        "scene": "日常求助 · explain sth to sb",
        "zhPrompt": "你能用更简单的话向新成员解释一下这条报销规定吗？",
        "keySkeleton": "explain sth to sb",
        "hintKeywords": ["explain", "rule", "to", "new members"],
        "requiredPatterns": [
            r"\bexplain\s+.+\s+to\s+(?:the\s+)?new\s+(?:members|staff|teammates)\b",
            r"\b(?:rule|policy)\b",
        ],
        "naturalRef": "Could you explain this expense rule to the new members in simpler terms?",
        "formalRef": "Could you explain the reimbursement policy to the new staff in plain terms?",
        "pitfallTip": "explain 不能接双宾语（严禁 explain the new members this rule），必须用 explain sth to sb。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_08",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G10",
        "topicTag": "transport_travel",
        "level": "A2",
        "scene": "日常出行 · 单句单谓语与目的不定式",
        "zhPrompt": "他提早二十分钟出门，为了避开早高峰的地铁人潮。",
        "keySkeleton": "verb ... to avoid ...",
        "hintKeywords": ["left early", "to avoid", "rush-hour", "crowds"],
        "requiredPatterns": [
            r"\b(?:left|headed\s+out|departed)\b",
            r"\bto\s+avoid\b",
        ],
        "naturalRef": "He left twenty minutes early to avoid the rush-hour subway crowds.",
        "formalRef": "He departed twenty minutes ahead of schedule to avoid the peak-hour underground crowds.",
        "pitfallTip": "一个简单句只能有一个谓语动词 left，后面的目的动作必须降级为不定式 to avoid，绝不并列裸动词。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_09",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G11",
        "topicTag": "city_housing",
        "level": "B1",
        "scene": "生活决策 · consider doing / afford to do",
        "zhPrompt": "我们正在考虑搬到更安静的社区，但目前还负担不起市中心的房租。",
        "keySkeleton": "consider doing / afford to do",
        "hintKeywords": ["consider", "moving", "afford", "rent"],
        "requiredPatterns": [
            r"\bconsider(?:s|ed|ing)?\s+(?:moving|relocating)\b",
            r"\b(?:cannot|can't|unable\s+to)\s+(?:currently\s+|still\s+)?afford\b",
        ],
        "naturalRef": "We are considering moving to a quieter neighbourhood, but we can't afford downtown rent yet.",
        "formalRef": "We are considering relocating to a quieter district, although we cannot currently afford to pay city-centre rent.",
        "pitfallTip": "consider 表“考虑做某事”必接 doing（绝不写 consider to move），afford 接动作必用 afford to do。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_modals_valency_10",
        "groupId": "sb_modals_valency",
        "linkedSpineId": "G10",
        "topicTag": "education",
        "level": "B1",
        "scene": "邮件收尾 · 介词 to + doing 避坑",
        "zhPrompt": "我期待下周与你见面，并一起复盘第二阶段的反馈。",
        "keySkeleton": "look forward to doing",
        "hintKeywords": ["look forward to", "meeting", "reviewing", "feedback"],
        "requiredPatterns": [
            r"\blook(?:s|ed|ing)?\s+forward\s+to\s+meeting\b",
            r"\bfeedback\b",
        ],
        "naturalRef": "I am looking forward to meeting you next week and reviewing the second-stage feedback together.",
        "formalRef": "I look forward to meeting you next week and reviewing the phase-two feedback together.",
        "pitfallTip": "look forward to 中的 to 是介词而非不定式符号，后面接动作必须用 meeting，绝不能写 to meet。",
        "source": dict(SELF_GEN_SOURCE),
    },

    # ==================== Group 8: sb_cond_compare (10 items, G12) ====================
    {
        "itemId": "sb_cond_compare_01",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "work_economy",
        "level": "B1",
        "scene": "日常推理 · must have done 过去肯定推测",
        "zhPrompt": "她的办公桌空荡荡的，她准是已经提前出发去机场了。",
        "keySkeleton": "must have done",
        "hintKeywords": ["desk", "must have", "left", "airport"],
        "requiredPatterns": [
            r"\bmust\s+have\s+(?:already\s+)?(?:left|departed|headed)\b",
            r"\bairport\b",
        ],
        "naturalRef": "Her desk is empty, so she must have already left for the airport.",
        "formalRef": "Since her workspace is clear, she must have departed early for the airport.",
        "pitfallTip": "对已经发生的过去事件做高把握推测，固定用 must have + 过去分词（绝不写 must left）。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_02",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "technology",
        "level": "B1",
        "scene": "项目复盘 · should have done 遗憾复盘",
        "zhPrompt": "我们在发布系统升级之前，本应该先做好完整的数据备份。",
        "keySkeleton": "should have done",
        "hintKeywords": ["should have", "backed up", "data", "upgrade"],
        "requiredPatterns": [
            r"\bshould\s+have\s+(?:backed\s+up|completed\s+a\s+full\s+backup|created\s+a\s+full\s+backup)\b",
            r"\b(?:upgrade|update)\b",
        ],
        "naturalRef": "We should have backed up all the data before rolling out the system upgrade.",
        "formalRef": "We should have completed a full backup of the data prior to deploying the system update.",
        "pitfallTip": "表达“过去本该做却没做”用 should have done，注意 back up 的过去分词是 backed up。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_03",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "society_culture",
        "level": "B2",
        "scene": "排除误判 · can't / couldn't have done",
        "zhPrompt": "他当时正在国外出差，不可能参加昨晚的社区会议。",
        "keySkeleton": "can't / couldn't have done",
        "hintKeywords": ["abroad", "can't have", "attended", "meeting"],
        "requiredPatterns": [
            r"\b(?:can't|cannot|couldn't|could\s+not)\s+have\s+attended\b",
            r"\bmeeting\b",
        ],
        "naturalRef": "He was travelling abroad for work, so he can't have attended last night's community meeting.",
        "formalRef": "As he was overseas on business, he could not have attended the community meeting last evening.",
        "pitfallTip": "对过去的否定推测必须用 can't/couldn't have done，绝不能用 mustn't have done。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_04",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "transport_travel",
        "level": "B1",
        "scene": "城市讨论 · 现在反事实虚拟条件句",
        "zhPrompt": "如果这趟火车班次更密集一些，更多通勤者就会把私家车留在家里。",
        "keySkeleton": "If + past simple, ... would + do",
        "hintKeywords": ["if", "ran", "more frequently", "would leave"],
        "requiredPatterns": [
            r"\bif\b.*\b(?:ran|operated)\b",
            r"\bwould\s+leave\b",
        ],
        "naturalRef": "If the train ran more frequently, more commuters would leave their cars at home.",
        "formalRef": "If rail services operated more frequently, more commuters would leave their private vehicles at home.",
        "pitfallTip": "与现在事实相反的虚拟条件句：if 从句动词退一格用过去式（ran），主句用 would + 原形。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_05",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "work_economy",
        "level": "B1",
        "scene": "提出建议 · If I were in your position",
        "zhPrompt": "如果我处在你的位置，我会先用小规模样本测试这个新功能。",
        "keySkeleton": "If I were ..., I would ...",
        "hintKeywords": ["if I were", "position", "would test", "feature"],
        "requiredPatterns": [
            r"\bif\s+i\s+were\b",
            r"\bi\s+would\s+(?:test|pilot)\b",
        ],
        "naturalRef": "If I were in your shoes, I would test the new feature with a small sample first.",
        "formalRef": "If I were in your position, I would pilot the new feature using a small sample initially.",
        "pitfallTip": "虚拟条件句中 be 动词标准用 were（If I were...），且 if 从句中不直接写 would。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_06",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "transport_travel",
        "level": "B2",
        "scene": "出行复盘 · 过去反事实虚拟条件句",
        "zhPrompt": "要是我们提前一个月订票，本可以省下近一半的机票费用。",
        "keySkeleton": "If + had done, ... would/could have done",
        "hintKeywords": ["if", "had booked", "would have saved", "flights"],
        "requiredPatterns": [
            r"\bif\b.*\bhad\s+(?:booked|reserved)\b",
            r"\b(?:would|could)\s+have\s+saved\b",
        ],
        "naturalRef": "If we had booked a month earlier, we could have saved almost half the flight cost.",
        "formalRef": "If we had reserved the tickets a month in advance, we would have saved nearly half the airfare.",
        "pitfallTip": "与过去事实相反的复盘：if 从句用 had done，主句必须配 would/could have done。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_07",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "work_economy",
        "level": "B2",
        "scene": "复盘总结 · It was ... that ... 强调句",
        "zhPrompt": "正是及时的跨团队沟通，才化解了这次交付延误。",
        "keySkeleton": "It was ... that ...",
        "hintKeywords": ["it was", "timely communication", "that", "resolved"],
        "requiredPatterns": [
            r"\bit\s+was\b.+\bthat\b",
            r"\b(?:resolved|fixed|cleared\s+up|prevented)\b",
        ],
        "naturalRef": "It was timely communication across teams that fixed the delivery delay.",
        "formalRef": "It was timely communication between departments that resolved the delivery delay.",
        "pitfallTip": "检验强调句的秘诀：去掉 It was 和 that 后，剩余部分仍应是一个完整通顺的句子。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_08",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "technology",
        "level": "B2",
        "scene": "成果汇报 · Not only 句首半倒装",
        "zhPrompt": "这套自动化流程不仅缩短了响应时间，还显著减少了人为失误。",
        "keySkeleton": "Not only did/does ..., but ... also ...",
        "hintKeywords": ["not only", "did", "response times", "errors"],
        "requiredPatterns": [
            r"^\s*not\s+only\s+(?:did|does|has)\b",
            r"\bbut\b.+\balso\b",
        ],
        "naturalRef": "Not only did the automated workflow cut response times, but it also significantly reduced human errors.",
        "formalRef": "Not only did the automated workflow shorten response times, but it also substantially reduced human error.",
        "pitfallTip": "Not only 置于句首时，前半句必须半倒装（助动词 did/does 提前），后半句 but also 保持正常语序。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_09",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "environment",
        "level": "B2",
        "scene": "观点倡议 · Only by doing 句首半倒装",
        "zhPrompt": "只有改变日常消费习惯，我们才能从根本上减少塑料垃圾。",
        "keySkeleton": "Only by doing ... can we ...",
        "hintKeywords": ["only by", "changing", "can we", "plastic waste"],
        "requiredPatterns": [
            r"\bonly\s+by\s+[a-z]+ing\b",
            r"\bcan\s+we\b",
            r"\bplastic\s+waste\b",
        ],
        "naturalRef": "Only by changing our everyday consumption habits can we cut plastic waste at the source.",
        "formalRef": "Only by transforming daily consumption habits can we fundamentally reduce plastic waste.",
        "pitfallTip": "Only + 状语放句首时，倒装发生在后面的主句（can we reduce），前面的 by changing 不倒装。",
        "source": dict(SELF_GEN_SOURCE),
    },
    {
        "itemId": "sb_cond_compare_10",
        "groupId": "sb_cond_compare",
        "linkedSpineId": "G12",
        "topicTag": "work_economy",
        "level": "A2",
        "scene": "职场礼貌协商 · Could / Would 委婉请求",
        "zhPrompt": "你介意把周五的周会改到下午三点吗？这样海外同事也能参加。",
        "keySkeleton": "Would you mind doing ... / Could we ...?",
        "hintKeywords": ["would you mind", "moving", "could we", "overseas"],
        "requiredPatterns": [
            r"\b(?:would\s+you\s+mind\s+(?:moving|rescheduling)|could\s+we\s+(?:move|reschedule))\b",
            r"\b(?:colleagues|teammates)\b",
        ],
        "naturalRef": "Would you mind moving Friday's weekly call to three in the afternoon so our overseas teammates can join?",
        "formalRef": "Could we reschedule Friday's weekly meeting to three p.m. so that our overseas colleagues can attend?",
        "pitfallTip": "Would you mind 后接动作必用 doing（moving），用 Could / Would 替代 Can 让职场请求更礼貌专业。",
        "source": dict(SELF_GEN_SOURCE),
    },
]


def _find_node() -> str:
    for cand in ("/tmp/node22/bin/node", "/opt/homebrew/bin/node", "/usr/local/bin/node", "node"):
        if cand == "node" or Path(cand).exists():
            return cand
    return "node"


def main() -> None:
    # 0-Token export of existing 60 items from live pack (or existing source if already >= 60)
    base_data = json.loads(LIVE_PACK_PATH.read_text(encoding="utf-8"))
    old_groups = [g for g in base_data["groups"] if g["groupId"] not in {ng["groupId"] for ng in NEW_GROUPS}]
    old_items = [it for it in base_data["items"] if it["groupId"] not in {ng["groupId"] for ng in NEW_GROUPS}]
    assert len(old_groups) == 6 and len(old_items) == 60, (
        f"Expected 6 existing groups & 60 items, got {len(old_groups)} groups / {len(old_items)} items"
    )

    # Verify dual-reference regex self-match & Harper on all 20 new items
    harper_records = []
    for it in NEW_ITEMS:
        for p in it["requiredPatterns"]:
            rx = re.compile(p, re.IGNORECASE)
            assert rx.search(it["naturalRef"]), f"{it['itemId']} naturalRef failed pattern {p!r}: {it['naturalRef']}"
            assert rx.search(it["formalRef"]), f"{it['itemId']} formalRef failed pattern {p!r}: {it['formalRef']}"
        harper_records.append({"id": f"{it['itemId']}:nat", "text": it["naturalRef"]})
        harper_records.append({"id": f"{it['itemId']}:frm", "text": it["formalRef"]})

    proc = subprocess.run(
        [_find_node(), str(HARPER_SCRIPT)],
        input=json.dumps(harper_records, ensure_ascii=False),
        text=True,
        capture_output=True,
        check=True,
    )
    h_res = json.loads(proc.stdout)
    if h_res.get("totalIssues", 0) > 0:
        raise RuntimeError(f"Harper flagged new sentence builder items:\n{json.dumps(h_res['issues'], indent=2)}")

    merged_groups = old_groups + NEW_GROUPS
    merged_items = old_items + NEW_ITEMS
    assert len(merged_groups) == 8 and len(merged_items) == 80

    # Dedup check
    assert len({x["itemId"] for x in merged_items}) == 80
    assert len({x["zhPrompt"] for x in merged_items}) == 80
    assert len({re.sub(r"\s+", " ", x["naturalRef"].lower()) for x in merged_items}) == 80

    payload = {
        "packId": "v8_sentence_builder",
        "groups": merged_groups,
        "items": merged_items,
        "source": base_data.get("source") or dict(SELF_GEN_SOURCE),
    }
    SOURCE_OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"✅ Merged 60 existing + 20 new = 80 sentence builder items (Harper 0 issues, 100% dual regex match) -> {SOURCE_OUT_PATH}")


if __name__ == "__main__":
    main()
