#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.0 5 Chinese-Output High-Risk Clinic Cards §9 v2 Quality Workflow.

Strictly enforces V8 §8.1 4 QA Quota Guardrails & ADR-09:
  - Produces ONLY the 5 Chinese-output redline clinic cards:
      1. atom:clinic:out_tense_passive (with verified 50-row irregular verb table)
      2. atom:clinic:out_double_verb
      3. atom:clinic:out_articles_uncountable
      4. atom:clinic:out_punctuation_splice
      5. atom:clinic:out_discourse_logic
  - Risk Tier = `high` (3 independent strong reviewers: examiner, native_editor, learner)
    + 0-Token Objective Gate (schema + Harper en-GB + L-LEN/L-LEN2/L-POS/L-PAREN/L-HINT/L-BANNED)
    + Guardrail #3 small-batch stage-end audit (20% / min 3 cards = 3 cards instead of 100%).
  - Supports `--budget` CLI (0 model calls) BEFORE running any LLM calls.

CLI Usage (0 model calls):
  python3 scripts/resources/quality/v8_clinic_cards_workflow.py --budget
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import statistics
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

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
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"
SPEC_CARD_PATH = ROOT / "scripts" / "resources" / "quality" / "specs" / "v8_clinic_cards_spec.md"
BUILD_STAGING_PATH = ROOT / "scripts" / "resources" / "build" / "v8_clinic_output_staging.json"
PACKS_V8_DIR = ROOT / "web" / "public" / "packs" / "v8"
REVIEW_OUT_ROOT = ROOT / "scripts" / "resources" / "review"
NODE_BIN = "/tmp/node22/bin/node" if Path("/tmp/node22/bin/node").exists() else "node"

BANNED_TOKENS = ["538", "179", "1420", "1,420", "4480", "4,480", "王陆", "刘洪波", "顾家北", "剑桥真题", "etymonline"]
PAREN_SELF_EXPLAIN_RE = re.compile(r"[（(][^）)]{4,}[）)]")
HINT_LEAK_RE = re.compile(r"\(Hint:|找.{0,8}原词", re.IGNORECASE)

NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any file/shell/search tools. Do NOT read any workspace files. "
    "Work ONLY from this prompt and call `finish` directly with the required JSON.\n"
)

# Verified 50 high-frequency irregular verbs for Card 1 (`out_tense_passive`) static drawer
IRREGULAR_VERBS_50: List[Dict[str, str]] = [
    {"base": "be", "past": "was / were", "pp": "been", "zh": "是；存在"},
    {"base": "become", "past": "became", "pp": "become", "zh": "变成，成为"},
    {"base": "begin", "past": "began", "pp": "begun", "zh": "开始"},
    {"base": "break", "past": "broke", "pp": "broken", "zh": "打破；中断"},
    {"base": "bring", "past": "brought", "pp": "brought", "zh": "带来"},
    {"base": "build", "past": "built", "pp": "built", "zh": "建造"},
    {"base": "buy", "past": "bought", "pp": "bought", "zh": "购买"},
    {"base": "catch", "past": "caught", "pp": "caught", "zh": "抓住；赶上"},
    {"base": "choose", "past": "chose", "pp": "chosen", "zh": "选择"},
    {"base": "come", "past": "came", "pp": "come", "zh": "来"},
    {"base": "cost", "past": "cost", "pp": "cost", "zh": "花费"},
    {"base": "cut", "past": "cut", "pp": "cut", "zh": "削减；切"},
    {"base": "do", "past": "did", "pp": "done", "zh": "做"},
    {"base": "draw", "past": "drew", "pp": "drawn", "zh": "画；得出（结论）"},
    {"base": "drive", "past": "drove", "pp": "driven", "zh": "驱动；驾驶"},
    {"base": "eat", "past": "ate", "pp": "eaten", "zh": "吃"},
    {"base": "fall", "past": "fell", "pp": "fallen", "zh": "下降；跌落"},
    {"base": "feel", "past": "felt", "pp": "felt", "zh": "感觉"},
    {"base": "find", "past": "found", "pp": "found", "zh": "发现"},
    {"base": "fly", "past": "flew", "pp": "flown", "zh": "飞；乘飞机"},
    {"base": "forget", "past": "forgot", "pp": "forgotten", "zh": "忘记"},
    {"base": "get", "past": "got", "pp": "got", "zh": "得到；变得"},
    {"base": "give", "past": "gave", "pp": "given", "zh": "给予"},
    {"base": "go", "past": "went", "pp": "gone", "zh": "去"},
    {"base": "grow", "past": "grew", "pp": "grown", "zh": "增长；种植"},
    {"base": "have", "past": "had", "pp": "had", "zh": "拥有"},
    {"base": "hear", "past": "heard", "pp": "heard", "zh": "听见"},
    {"base": "hold", "past": "held", "pp": "held", "zh": "举办；持有"},
    {"base": "keep", "past": "kept", "pp": "kept", "zh": "保持"},
    {"base": "know", "past": "knew", "pp": "known", "zh": "知道"},
    {"base": "lead", "past": "led", "pp": "led", "zh": "导致；引领"},
    {"base": "leave", "past": "left", "pp": "left", "zh": "离开；留下"},
    {"base": "lose", "past": "lost", "pp": "lost", "zh": "失去"},
    {"base": "make", "past": "made", "pp": "made", "zh": "制造；促使"},
    {"base": "mean", "past": "meant", "pp": "meant", "zh": "意味着"},
    {"base": "meet", "past": "met", "pp": "met", "zh": "满足；遇见"},
    {"base": "pay", "past": "paid", "pp": "paid", "zh": "支付"},
    {"base": "put", "past": "put", "pp": "put", "zh": "放置；投入"},
    {"base": "read", "past": "read", "pp": "read", "zh": "阅读"},
    {"base": "rise", "past": "rose", "pp": "risen", "zh": "上升（不及物）"},
    {"base": "run", "past": "ran", "pp": "run", "zh": "运行；经营"},
    {"base": "say", "past": "said", "pp": "said", "zh": "说"},
    {"base": "see", "past": "saw", "pp": "seen", "zh": "看见；见证"},
    {"base": "sell", "past": "sold", "pp": "sold", "zh": "销售"},
    {"base": "send", "past": "sent", "pp": "sent", "zh": "发送"},
    {"base": "set", "past": "set", "pp": "set", "zh": "设立；制定"},
    {"base": "show", "past": "showed", "pp": "shown", "zh": "显示；表明"},
    {"base": "speak", "past": "spoke", "pp": "spoken", "zh": "说（语言）"},
    {"base": "spend", "past": "spent", "pp": "spent", "zh": "花费（时间/金钱）"},
    {"base": "write", "past": "wrote", "pp": "written", "zh": "写作；撰写"},
]

CLINIC_CARD_SPECS: List[Dict[str, Any]] = [
    {
        "atomId": "atom:clinic:out_tense_passive",
        "title": "语法纠错 1 · 时间与主被动（附 50 高频不规则动词表）",
        "subtitle": "锁定过去/现在/完成态时间锚点，杜绝 Task 1 流程图漏 be 动词或误用不及物动词被动",
        "catExemptDim": "grammar",
        "catExemptMinCefr": 3,
        "focusBrief": (
            "Focus on: (1) past-year Task 1 charts using simple past (`rose`, `fell`, `spent`), "
            "(2) passive voice `be + past participle` in process diagrams (`are sorted`, `is heated`), "
            "(3) intransitive verbs NEVER taking passive (`occur`, `rise`, `happen`, `consist of`), "
            "(4) present perfect (`has grown since 2010`) vs simple past (`grew in 2010`)."
        ),
        "requiredQuestionIndices": [0, 1, 2, 0, 1, 2, 0],
        "requiredRuleIndices": [1, 2],
    },
    {
        "atomId": "atom:clinic:out_double_verb",
        "title": "语法纠错 2 · 一句一谓语（解决双动词与缺系动词）",
        "subtitle": "彻底消灭 `There have many people...`、`I very agree`、`Government should encourages` 等中式重伤",
        "catExemptDim": "grammar",
        "catExemptMinCefr": 3,
        "focusBrief": (
            "Focus on: (1) `There are` (never `There have`), "
            "(2) adjectives need `be` (`is convenient`, never `very convenient` as verb), "
            "(3) two verbs in one clause require `to`, `-ing`, or a conjunction (`want to improve`, `by reducing`), "
            "(4) modal verbs take bare infinitive (`should invest`, never `should invests` or `can reducing`)."
        ),
        "requiredQuestionIndices": [1, 2, 0, 1, 2, 0, 1],
        "requiredRuleIndices": [2, 0],
    },
    {
        "atomId": "atom:clinic:out_articles_uncountable",
        "title": "语法纠错 3 · 冠词与可数 / 不可数易错点",
        "subtitle": "单数可数名词绝不裸奔；information / advice / equipment / research / traffic 绝不加 s",
        "catExemptDim": "grammar",
        "catExemptMinCefr": 4,
        "focusBrief": (
            "Focus on: (1) singular countable nouns MUST have a/an/the/possessive or become plural (`Play a vital role`, `Cities face traffic congestion`), "
            "(2) IELTS high-frequency uncountable nouns (`information`, `equipment`, `research`, `transport`, `furniture`, `advice`, `evidence`) take NO `-s` and NO `a/an`, "
            "(3) `fewer` + countable plural vs `less` + uncountable, "
            "(4) `a` vs `an` by sound (`an urban area`, `a university`)."
        ),
        "requiredQuestionIndices": [2, 0, 1, 2, 0, 1, 2],
        "requiredRuleIndices": [0, 1],
    },
    {
        "atomId": "atom:clinic:out_punctuation_splice",
        "title": "语法纠错 4 · 逗号拼接与句子边界",
        "subtitle": "告别 `Although...but`、`Because...so` 与逗号硬粘两句完整话（Comma Splice）",
        "catExemptDim": "grammar",
        "catExemptMinCefr": 3,
        "focusBrief": (
            "Focus on: (1) comma splice (`The cost rose, demand fell.` -> use `;` or `, and` or `.`), "
            "(2) `however` / `therefore` are adverbs, NOT conjunctions (`...; however, ...` never `..., however, ...` joining two full clauses), "
            "(3) NEVER pair `although` with `but` or `because` with `so`, "
            "(4) sentence fragments missing a main clause (`Because cities grew rapidly.` alone)."
        ),
        "requiredQuestionIndices": [0, 2, 1, 0, 2, 1, 0],
        "requiredRuleIndices": [1, 0],
    },
    {
        "atomId": "atom:clinic:out_discourse_logic",
        "title": "语法纠错 5 · 语篇衔接与逻辑路标",
        "subtitle": "走出中式万能 because/so/but，精准区分让步、对比、因果与举例路标",
        "catExemptDim": "logic",
        "catExemptMinCefr": 4,
        "focusBrief": (
            "Focus on: (1) `whereas` / `while` for direct contrast between two groups/trends, "
            "(2) `despite` / `in spite of` + noun phrase vs `although` + clause, "
            "(3) `consequently` / `as a result` for cause-effect vs `furthermore` / `in addition` for parallel addition, "
            "(4) matching polarity so `however`/`yet` is NEVER used between two ideas pointing in the same direction."
        ),
        "requiredQuestionIndices": [1, 0, 2, 1, 0, 2, 1],
        "requiredRuleIndices": [2, 1],
    },
]

SCHEMA_CLINIC_CARD = {
    "type": "object",
    "properties": {
        "atomId": {"type": "string"},
        "diagram": {
            "type": "object",
            "properties": {
                "headline": {"type": "string"},
                "wrongExample": {"type": "string"},
                "rightExample": {"type": "string"},
                "explanation": {"type": "string"},
                "staticGuide": {
                    "type": "object",
                    "properties": {
                        "plainAnalogy": {"type": "string"},
                        "stepByStep": {"type": "array", "items": {"type": "string"}},
                        "commonQuestions": {
                            "type": "array",
                            "items": {
                                "type": "object",
                                "properties": {"q": {"type": "string"}, "a": {"type": "string"}},
                                "required": ["q", "a"],
                            },
                        },
                    },
                    "required": ["plainAnalogy", "stepByStep", "commonQuestions"],
                },
            },
            "required": ["headline", "wrongExample", "rightExample", "explanation", "staticGuide"],
        },
        "questions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "questionId": {"type": "string"},
                    "prompt": {"type": "string"},
                    "sentence": {"type": "string"},
                    "hint": {"type": "string"},
                    "options": {"type": "array", "items": {"type": "string"}},
                    "correctIndex": {"type": "integer"},
                    "explanation": {"type": "string"},
                },
                "required": ["questionId", "prompt", "sentence", "hint", "options", "correctIndex", "explanation"],
            },
        },
        "consolidationRules": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "ruleIdx": {"type": "integer"},
                    "headline": {"type": "string"},
                    "question": {"type": "string"},
                    "options": {"type": "array", "items": {"type": "string"}},
                    "correctIndex": {"type": "integer"},
                    "why": {"type": "string"},
                },
                "required": ["ruleIdx", "headline", "question", "options", "correctIndex", "why"],
            },
        },
    },
    "required": ["atomId", "diagram", "questions", "consolidationRules"],
}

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


def sha256_short(obj: Any) -> str:
    raw = json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def run_harper_texts(records: List[Dict[str, str]]) -> List[Dict[str, Any]]:
    if not records:
        return []
    proc = subprocess.run(
        [NODE_BIN, str(HARPER_SCRIPT)],
        input=json.dumps(records, ensure_ascii=False),
        capture_output=True,
        text=True,
        timeout=30,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Harper failed: {proc.stderr[:400]}")
    return json.loads(proc.stdout).get("issues", [])


def check_mcq(
    qid: str,
    prompt: str,
    options: List[str],
    correct_idx: int,
    hint: str = "",
) -> List[str]:
    errs: List[str] = []
    if len(options) != 3:
        errs.append(f"{qid}: expected 3 options, got {len(options)}")
        return errs
    if not (0 <= correct_idx < 3):
        errs.append(f"{qid}: invalid correctIndex {correct_idx}")
        return errs
    if len({o.strip().lower() for o in options}) != 3:
        errs.append(f"{qid}: duplicate options")
    if HINT_LEAK_RE.search(prompt) or HINT_LEAK_RE.search(hint):
        errs.append(f"{qid}: prompt/hint has forbidden leak prefix")

    blob = " ".join([prompt, hint, *options]).lower()
    for tok in BANNED_TOKENS:
        if tok.lower() in blob:
            errs.append(f"{qid}: banned token {tok!r}")

    for opt in options:
        if PAREN_SELF_EXPLAIN_RE.search(opt):
            errs.append(f"{qid}: parenthetical explanation inside option {opt!r}")

    lens = [len(o.strip()) for o in options]
    c_len = lens[correct_idx]
    dist = [lens[i] for i in range(3) if i != correct_idx]
    med = statistics.median(dist) if dist else 1
    if med > 0 and (c_len / med) > 1.28:
        errs.append(f"{qid}: L-LEN2 {c_len / med:.2f} > 1.28 (correct={c_len}, dist={dist})")

    return errs


def run_clinic_card_objective_gate(
    spec: Dict[str, Any],
    card: Dict[str, Any],
    *,
    run_harper: bool = True,
) -> ObjectiveResult:
    errs: List[str] = []
    aid = spec["atomId"]

    diag = card.get("diagram")
    if not isinstance(diag, dict):
        errs.append(f"{aid}: missing diagram")
        return ObjectiveResult(passed=False, errors=errs)

    for req_k in ("headline", "wrongExample", "rightExample", "explanation"):
        if not str(diag.get(req_k, "")).strip():
            errs.append(f"{aid}: diagram missing {req_k}")

    sg = diag.get("staticGuide") or {}
    if not str(sg.get("plainAnalogy", "")).strip() or len(sg.get("stepByStep", [])) < 2 or len(sg.get("commonQuestions", [])) < 2:
        errs.append(f"{aid}: diagram.staticGuide incomplete (need plainAnalogy, >=2 stepByStep, >=2 commonQuestions)")

    harper_records: List[Dict[str, str]] = []
    right_ex = str(diag.get("rightExample", "")).strip()
    # Strip any leading ✅ emoji before sending to Harper
    clean_right_ex = re.sub(r"^[✅❌\s]+", "", right_ex).strip()
    if clean_right_ex:
        harper_records.append({"id": f"{aid}:diagram.rightExample", "text": clean_right_ex})

    qs = card.get("questions", [])
    if len(qs) != 7:
        errs.append(f"{aid}: expected 7 questions, got {len(qs)}")
    for idx, q in enumerate(qs):
        qid = q.get("questionId") or f"{aid}_q{idx + 1}"
        errs.extend(
            check_mcq(
                qid,
                str(q.get("prompt", "")),
                list(q.get("options", [])),
                int(q.get("correctIndex", -1)),
                str(q.get("hint", "")),
            )
        )
        sent = str(q.get("sentence", "")).strip()
        opts = list(q.get("options", []))
        cidx = int(q.get("correctIndex", -1))
        if 0 <= cidx < len(opts):
            c_opt = opts[cidx].strip()
            # If sentence has blank `____`, reconstruct full English sentence for Harper verification!
            if "____" in sent:
                filled = re.sub(r"_{3,}", c_opt, sent, count=1)
                harper_records.append({"id": qid, "text": filled})
            elif re.match(r"^[A-Z][A-Za-z0-9 ,;:'\"-]{15,}[.?!]$", c_opt):
                harper_records.append({"id": qid, "text": c_opt})

    rules = card.get("consolidationRules", [])
    if len(rules) != 2:
        errs.append(f"{aid}: expected 2 consolidationRules, got {len(rules)}")
    for r_idx, r in enumerate(rules):
        errs.extend(
            check_mcq(
                f"{aid}:rule{r_idx + 1}",
                str(r.get("question", "")),
                list(r.get("options", [])),
                int(r.get("correctIndex", -1)),
            )
        )
        if not str(r.get("why", "")).strip():
            errs.append(f"{aid}:rule{r_idx + 1}: missing why")

    if run_harper and harper_records:
        try:
            issues = run_harper_texts(harper_records)
            for iss in issues:
                errs.append(
                    f"Harper[{iss['id']}] {iss['kind']}: {iss['problemText']!r} -> {iss['message']}"
                )
        except Exception as exc:
            errs.append(f"Harper execution error: {exc}")

    return ObjectiveResult(passed=len(errs) == 0, errors=errs)


def build_clinic_author_prompt(spec: Dict[str, Any]) -> str:
    spec_text = SPEC_CARD_PATH.read_text(encoding="utf-8")
    return (
        "You are a senior IELTS Writing & Grammar specialist authoring one V8.0 Chinese-Output Redline Clinic Card.\n"
        "Follow EVERY rule in the spec card below.\n\n"
        f"[SPEC CARD]\n{spec_text}\n\n"
        "[CARD BRIEF]\n"
        f"- atomId: {spec['atomId']}\n"
        f"- title: {spec['title']}\n"
        f"- subtitle: {spec['subtitle']}\n"
        f"- focus: {spec['focusBrief']}\n"
        f"- requiredQuestionCorrectIndices (len=7): {spec['requiredQuestionIndices']}\n"
        f"- requiredConsolidationRuleCorrectIndices (len=2): {spec['requiredRuleIndices']}\n\n"
        "CRITICAL REQUIREMENTS:\n"
        "1. Strictly use `requiredQuestionCorrectIndices` and `requiredConsolidationRuleCorrectIndices` so answer indices are balanced across 0/1/2.\n"
        "2. All 3 options in EVERY question & consolidationRule MUST have closely matched lengths (correct / median(distractors) <= 1.25; NEVER make the correct option noticeably longer).\n"
        "3. ZERO parenthetical explanations inside options like `（被动语态）`.\n"
        "4. `diagram.rightExample` AND every reconstructed correct sentence (replacing `____` in `sentence` with `options[correctIndex]`, OR full-sentence correct options) MUST be clean British English with ZERO Automattic Harper errors (use Oxford comma, British spelling like `programme`/`centre`/`organisation`, sentence <= 30 words).\n"
        "5. `hint` MUST be subtle and NEVER contain the answer word verbatim.\n"
        "6. `questionId` format: `<short_slug>_q1`..`<short_slug>_q7`; `consolidationRules` have `ruleIdx: 1` and `ruleIdx: 2`.\n"
        "7. Explanations and `staticGuide` MUST be plain, vivid Chinese with zero intimidating grammar jargon.\n"
        + NO_TOOLS_GUARD
    )


def build_clinic_reviewer_prompt(batch_items: List[ReviewItem], perspective: str) -> str:
    spec_text = SPEC_CARD_PATH.read_text(encoding="utf-8")
    role_desc = {
        "examiner": "IELTS Band 9 Examiner: check accuracy of grammar rules, single unambiguous answer, IELTS Task 1/2 relevance, and fair distractor design.",
        "native_editor": "Native British English Editor: verify every correct example & filled sentence sounds completely natural idiomatic British academic English, zero Chinglish, zero punctuation errors.",
        "learner": "Chinese Adult English Learner (B1->B2): verify diagrams, hints, and Chinese explanations are immediately intuitive, jargon-free, and genuinely cure the redline mistake without leaking answers.",
    }.get(perspective, "Quality Reviewer")
    payload = [{"id": it.item_id, "card": it.content} for it in batch_items]
    return (
        f"You are the `{perspective}` reviewer for V8.0 High-Risk Output Clinic Cards.\n"
        f"Perspective focus: {role_desc}\n"
        "Reject ONLY for genuine grammar/naturalness/ambiguity/spoiler/pedagogical defects, with concrete `fix` instructions.\n\n"
        f"[SPEC CARD SUMMARY]\n{spec_text[:1800]}\n\n"
        f"[CARDS TO REVIEW ({len(payload)})]\n{json.dumps(payload, ensure_ascii=False, indent=2)}\n"
        + NO_TOOLS_GUARD
    )


def write_final_clinic_pack(approved_map: Dict[str, Dict[str, Any]]) -> Dict[str, Any]:
    PACKS_V8_DIR.mkdir(parents=True, exist_ok=True)
    cards = []
    for spec in CLINIC_CARD_SPECS:
        aid = spec["atomId"]
        raw = approved_map[aid]
        card_obj: Dict[str, Any] = {
            "atomId": aid,
            "domain": "clinic",
            "group": "output_redline",
            "title": spec["title"],
            "subtitle": spec["subtitle"],
            "catExemptDim": spec["catExemptDim"],
            "catExemptMinCefr": spec["catExemptMinCefr"],
            "diagram": raw["diagram"],
            "questions": raw["questions"],
            "consolidationRules": raw["consolidationRules"],
            "source": {
                "origin": "self_generated",
                "license": "CC BY-SA 4.0",
                "notes": "V8.0 Chinese-output redline clinic card (high-risk 3-reviewer + Harper en-GB QC)",
            },
        }
        if aid == "atom:clinic:out_tense_passive":
            card_obj["irregularVerbTable"] = IRREGULAR_VERBS_50
        cards.append(card_obj)

    base = {
        "packId": "v8_clinic_output_cards",
        "totalCards": len(cards),
        "cards": cards,
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "notes": "V8.0 5 Chinese-output redline clinic cards",
        },
    }
    ver = f"8.0.0-{sha256_short(base)}"
    full = {**base, "version": ver}
    out_path = PACKS_V8_DIR / "clinic_output_cards.json"
    out_path.write_text(json.dumps(full, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {
        "totalCards": len(cards),
        "totalQuestions": sum(len(c["questions"]) for c in cards),
        "irregularVerbsCount": len(IRREGULAR_VERBS_50),
        "version": ver,
    }


async def run_v8_clinic_cards_workflow(
    *,
    agent_fn: Any,
    parallel_fn: Any = None,
    phase_fn: Any = None,
    log_fn: Any = None,
    cache_path: Path = DEFAULT_CACHE_PATH,
    batch_name: str = "v8_clinic_output_cards_v1",
    run_stage_audit: bool = True,
    run_harper: bool = True,
) -> Tuple[List[Any], Any, Dict[str, Any]]:
    _phase = phase_fn or (lambda _m: None)
    _log = log_fn or (lambda _m: None)

    cache = ReviewCache(cache_path)
    existing_staging: Dict[str, Any] = {}
    if BUILD_STAGING_PATH.exists():
        existing_staging = json.loads(BUILD_STAGING_PATH.read_text(encoding="utf-8"))

    _phase("1. Author 5 Chinese-Output Redline Clinic Cards")
    missing_specs = [s for s in CLINIC_CARD_SPECS if s["atomId"] not in existing_staging]
    if missing_specs:
        async def _author_one(spec: Dict[str, Any]) -> Tuple[str, Dict[str, Any]]:
            res = await agent_fn(
                build_clinic_author_prompt(spec),
                schema=SCHEMA_CLINIC_CARD,
                role=f"Author {spec['atomId'].split(':')[-1]}",
                model="inherit",
            )
            return spec["atomId"], res if isinstance(res, dict) else {}

        if parallel_fn is not None:
            pairs = await parallel_fn(missing_specs, _author_one)
        else:
            pairs = [await _author_one(s) for s in missing_specs]

        for aid, card_data in pairs:
            existing_staging[aid] = card_data
        BUILD_STAGING_PATH.parent.mkdir(parents=True, exist_ok=True)
        BUILD_STAGING_PATH.write_text(
            json.dumps(existing_staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    review_items = [
        ReviewItem(
            item_id=spec["atomId"],
            content=existing_staging.get(spec["atomId"], {}),
            risk_level="high",
            category="v8_clinic_output_card",
            is_long_text=True,
            context={"cardSpec": spec},
            rubric_version="v2",
        )
        for spec in CLINIC_CARD_SPECS
    ]

    budget = estimate_call_budget(
        review_items,
        cache=cache,
        include_simulation=False,
        include_audit=run_stage_audit,
    )
    _log(
        f"[Clinic Cards Budget] total={budget.total_items}, cacheHits={budget.cache_hits}, "
        f"estCalls={budget.total_estimated_calls}"
    )

    def _objective_checker(item: ReviewItem) -> ObjectiveResult:
        return run_clinic_card_objective_gate(
            item.context["cardSpec"], item.content, run_harper=run_harper
        )

    async def _wf_reviewer(batch_items: List[ReviewItem], perspective: str, model: str, is_audit: bool) -> Any:
        tag = "audit_" if is_audit else ""
        return await agent_fn(
            build_clinic_reviewer_prompt(batch_items, perspective),
            schema=SCHEMA_BATCH_REVIEWER,
            role=f"{tag}clinic_{perspective}({len(batch_items)})",
            model=model,
        )

    async def _wf_rewriter(item: ReviewItem, feedback: List[str], round_idx: int) -> Any:
        spec = item.context["cardSpec"]
        msg = (
            build_clinic_author_prompt(spec)
            + f"\n[REWRITE ROUND {round_idx}/2 — FIX ONLY THESE ISSUES]\n"
            + "\n".join(f"- {f}" for f in feedback)
            + f"\n\n[PREVIOUS DRAFT]\n{json.dumps(item.content, ensure_ascii=False, indent=2)}"
        )
        res = await agent_fn(
            msg,
            schema=SCHEMA_CLINIC_CARD,
            role=f"Rewrite {item.item_id.split(':')[-1]} R{round_idx}",
            model="inherit",
        )
        return res if isinstance(res, dict) else item.content

    _phase("2. Execute High-Risk §9 v2 Pipeline (Harper + 3 Reviewers + 20%/min-3 Stage Audit)")
    pipe = QualityPipeline(
        batch_name=batch_name,
        reviewer_caller=_wf_reviewer,
        objective_checker=_objective_checker,
        rewriter=_wf_rewriter,
        cache=cache,
        review_output_dir=REVIEW_OUT_ROOT / batch_name,
    )
    outcomes, report = await pipe.run(
        review_items,
        include_simulation=False,
        run_stage_audit=run_stage_audit,
    )

    approved_map = {o.item_id: o.final_content for o in outcomes if o.passed}
    for aid, content in approved_map.items():
        existing_staging[aid] = content
    BUILD_STAGING_PATH.write_text(
        json.dumps(existing_staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    build_stats: Dict[str, Any] = {}
    if len(approved_map) == len(CLINIC_CARD_SPECS):
        build_stats = write_final_clinic_pack(approved_map)
        _log(f"[Clinic Cards Pack Written] {json.dumps(build_stats, ensure_ascii=False)}")
    else:
        _log(f"[Clinic Cards WARNING] Only {len(approved_map)}/{len(CLINIC_CARD_SPECS)} passed.")

    return outcomes, report, build_stats


def main() -> int:
    ap = argparse.ArgumentParser(description="V8.0 Clinic Output Cards Quality Pipeline CLI")
    ap.add_argument("--budget", action="store_true", help="Print §9.11 pre-run call budget estimate (0 model calls)")
    args = ap.parse_args()

    if args.budget:
        items = [
            ReviewItem(
                item_id=spec["atomId"],
                content={"atomId": spec["atomId"], "placeholder": True},
                risk_level="high",
                category="v8_clinic_output_card",
                is_long_text=True,
                rubric_version="v2",
            )
            for spec in CLINIC_CARD_SPECS
        ]
        cache = ReviewCache(DEFAULT_CACHE_PATH)
        budget = estimate_call_budget(
            items,
            cache=cache,
            include_simulation=False,
            include_audit=True,
            expected_rewrite_rate=0.20,
        )
        print(json.dumps(budget.__dict__, ensure_ascii=False, indent=2))
        return 0

    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
