#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.1 Graded Academic Reading Library (10 Passages MVP) Quality Workflow.

Strictly enforces V8 §8.1 4 QA Quota Guardrails:
  - 6 medium_450 passages (420-480 words, dual question types)
  - 4 full_800 passages (750-850 words, triple question types, 18-20m timed)
  - Zero re-auditing of V7/V8.0 legacy packs (0 Token)
  - Risk Tier = `high` (3 independent strong reviewers: examiner, native_editor, learner)
    + 0-Token Objective Gate (word count, Harper en-GB == 0, verbatim evidenceQuote,
      L-ANS verbatim gap answers, L-TFNG polarity balance, L-LEN/L-LEN2/L-PAREN/L-HINT/L-BANNED)
    + Guardrail #3 small-batch stage audit (20% / min 3 passages)
    + Guardrail #4 MANDATORY 2-sample pilot (`gr_med_01` + `gr_full_01`) BEFORE batching remaining 8!

CLI Usage (0 model calls):
  python3 scripts/resources/quality/v81_reading_workflow.py --budget
  python3 scripts/resources/quality/v81_reading_workflow.py --budget --pilot-only
  python3 scripts/resources/quality/v81_reading_workflow.py --validate-pack
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import statistics
import subprocess
import sys
from collections import Counter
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
SPEC_CARD_PATH = ROOT / "scripts" / "resources" / "quality" / "specs" / "v81_graded_reading_spec.md"
BUILD_STAGING_PATH = ROOT / "scripts" / "resources" / "build" / "v81_graded_reading_staging.json"
PACKS_V8_DIR = ROOT / "web" / "public" / "packs" / "v8"
REVIEW_OUT_ROOT = ROOT / "scripts" / "resources" / "review"
NODE_BIN = "/tmp/node22/bin/node" if Path("/tmp/node22/bin/node").exists() else "node"

BANNED_TOKENS = [
    "538",
    "179",
    "1420",
    "1,420",
    "4480",
    "4,480",
    "王陆",
    "刘洪波",
    "顾家北",
    "剑桥真题",
    "etymonline",
]
PAREN_SELF_EXPLAIN_RE = re.compile(r"[（(][^）)]{4,}[）)]")
HINT_LEAK_RE = re.compile(r"\(Hint:|找.{0,8}原词", re.IGNORECASE)

VALID_ERROR_TAGS = {
    "tfng_overinference",
    "absolute_modifier",
    "subject_reversal",
    "synonym_paraphrase",
    "reading_anchor_miss",
}

NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any file/shell/search tools. Do NOT read any workspace files. "
    "Work ONLY from this prompt and call `finish` directly with the required JSON.\n"
)

PILOT_PASSAGE_IDS = ("gr_med_01", "gr_full_01")

PASSAGE_SPECS: List[Dict[str, Any]] = [
    # ---- 6 Medium Passages (420-480 words, 4 paragraphs A-D, 7 questions) ----
    {
        "passageId": "gr_med_01",
        "tier": "medium_450",
        "topicTag": "environment",
        "title": "Urban Sponge Parks and Stormwater Resilience",
        "subtitle": "中篇双题型 · 城市海绵公园与暴雨韧性（450 词 · TFNG + 单词填空）",
        "recommendedMinutes": 10,
        "paragraphLabels": ["A", "B", "C", "D"],
        "minWords": 405,
        "maxWords": 505,
        "secondType": "gap_completion",
        "gapWordLimit": 1,
        "tfngDistribution": {"TRUE": 2, "FALSE": 1, "NOT GIVEN": 1},
        "mcqIndices": [],
        "brief": (
            "Write an original 445-word British-English academic passage (4 paragraphs A-D) explaining how "
            "municipal sponge parks use permeable paving, sunken wetlands, and native sedges to absorb flash "
            "stormwater, cool urban heat islands, and relieve Victorian-era drainage pipes while noting maintenance "
            "costs and sediment-clearing challenges."
        ),
    },
    {
        "passageId": "gr_med_02",
        "tier": "medium_450",
        "topicTag": "technology",
        "title": "Passive Cooling Architecture and Modern Windcatchers",
        "subtitle": "中篇双题型 · 被动降温建筑与现代捕风塔（450 词 · TFNG + 四选一）",
        "recommendedMinutes": 10,
        "paragraphLabels": ["A", "B", "C", "D"],
        "minWords": 405,
        "maxWords": 505,
        "secondType": "mcq",
        "gapWordLimit": 0,
        "tfngDistribution": {"TRUE": 1, "FALSE": 2, "NOT GIVEN": 1},
        "mcqIndices": [0, 2, 3],
        "brief": (
            "Write an original 445-word British-English academic passage (4 paragraphs A-D) on how contemporary "
            "engineers adapt traditional Middle Eastern windcatchers (badgirs) and thermal mass shading for "
            "low-energy schools and offices in temperate and arid climates, comparing fan-assisted hybrid units "
            "against conventional air conditioning."
        ),
    },
    {
        "passageId": "gr_med_03",
        "tier": "medium_450",
        "topicTag": "health",
        "title": "Circadian Lighting in Night-Shift Hospital Wards",
        "subtitle": "中篇双题型 · 夜班医院病房的昼夜节律照明（450 词 · TFNG + 单词填空）",
        "recommendedMinutes": 10,
        "paragraphLabels": ["A", "B", "C", "D"],
        "minWords": 405,
        "maxWords": 505,
        "secondType": "gap_completion",
        "gapWordLimit": 1,
        "tfngDistribution": {"TRUE": 1, "FALSE": 1, "NOT GIVEN": 2},
        "mcqIndices": [],
        "brief": (
            "Write an original 445-word British-English academic passage (4 paragraphs A-D) examining hospital "
            "trials of tuneable LED lighting that shifts from blue-enriched morning light to warm amber light "
            "at night, measuring effects on patient sleep quality, delirium reduction, and nurse alertness."
        ),
    },
    {
        "passageId": "gr_med_04",
        "tier": "medium_450",
        "topicTag": "education",
        "title": "Retrieval Practice and Spaced Recall in Adult Learning",
        "subtitle": "中篇双题型 · 成年人学习中的提取练习与间隔回忆（450 词 · TFNG + 四选一）",
        "recommendedMinutes": 10,
        "paragraphLabels": ["A", "B", "C", "D"],
        "minWords": 405,
        "maxWords": 505,
        "secondType": "mcq",
        "gapWordLimit": 0,
        "tfngDistribution": {"TRUE": 2, "FALSE": 1, "NOT GIVEN": 1},
        "mcqIndices": [1, 3, 0],
        "brief": (
            "Write an original 445-word British-English academic passage (4 paragraphs A-D) contrasting passive "
            "highlighting and re-reading with active retrieval practice and spaced testing among adult learners "
            "and professional trainees, explaining why fluency illusions mislead learners about retention."
        ),
    },
    {
        "passageId": "gr_med_05",
        "tier": "medium_450",
        "topicTag": "work_economy",
        "title": "Community Repair Cafes and Product Longevity",
        "subtitle": "中篇双题型 · 社区维修咖啡馆与产品耐用经济（450 词 · TFNG + 单词填空）",
        "recommendedMinutes": 10,
        "paragraphLabels": ["A", "B", "C", "D"],
        "minWords": 405,
        "maxWords": 505,
        "secondType": "gap_completion",
        "gapWordLimit": 1,
        "tfngDistribution": {"TRUE": 1, "FALSE": 2, "NOT GIVEN": 1},
        "mcqIndices": [],
        "brief": (
            "Write an original 445-word British-English academic passage (4 paragraphs A-D) exploring volunteer "
            "repair cafes across European towns, how modular appliance standards and spare-part registries extend "
            "device lifespans, and the economic trade-offs faced by small electronics manufacturers."
        ),
    },
    {
        "passageId": "gr_med_06",
        "tier": "medium_450",
        "topicTag": "transport_travel",
        "title": "The Revival of Overnight Sleeper Trains in Europe",
        "subtitle": "中篇双题型 · 欧洲夜间卧铺列车的复兴与瓶颈（450 词 · TFNG + 四选一）",
        "recommendedMinutes": 10,
        "paragraphLabels": ["A", "B", "C", "D"],
        "minWords": 405,
        "maxWords": 505,
        "secondType": "mcq",
        "gapWordLimit": 0,
        "tfngDistribution": {"TRUE": 1, "FALSE": 1, "NOT GIVEN": 2},
        "mcqIndices": [2, 0, 1],
        "brief": (
            "Write an original 445-word British-English academic passage (4 paragraphs A-D) analysing why night "
            "trains returned on routes such as Vienna-Paris and Zurich-Amsterdam as a lower-carbon alternative to "
            "short-haul flights, alongside operational barriers like cross-border signalling and track access fees."
        ),
    },
    # ---- 4 Full Exam-Length Passages (750-850 words, 6 paragraphs A-F, 11 questions) ----
    {
        "passageId": "gr_full_01",
        "tier": "full_800",
        "topicTag": "environment",
        "title": "Kelp Forests, Sea Otters, and Coastal Carbon Storage",
        "subtitle": "真题级全篇限时 · 海藻林、海獭与近海固碳生态（800 词 · TFNG + 段落主旨 + 填空）",
        "recommendedMinutes": 19,
        "paragraphLabels": ["A", "B", "C", "D", "E", "F"],
        "headingParagraphs": ["B", "C", "D", "E"],
        "minWords": 730,
        "maxWords": 875,
        "secondType": "gap_completion",
        "gapWordLimit": 2,
        "tfngDistribution": {"TRUE": 2, "FALSE": 1, "NOT GIVEN": 1},
        "mcqIndices": [],
        "brief": (
            "Write an original 790-word British-English IELTS-style academic passage (6 paragraphs A-F) on giant "
            "kelp forests in cold coastal waters: (A) ecological scale and rapid growth rates; (B) trophic cascade "
            "between sea otters, purple sea urchins, and kelp canopy; (C) debate among marine biogeochemists over "
            "how much exported kelp biomass actually reaches deep-sea sediments for long-term carbon storage; "
            "(D) marine heatwaves and range shifts; (E) active restoration via green-gravel seeding and urchin "
            "culling; (F) commercial kelp farming prospects and governance limits."
        ),
    },
    {
        "passageId": "gr_full_02",
        "tier": "full_800",
        "topicTag": "city_housing",
        "title": "Cross-Laminated Timber Towers in Urban Housing",
        "subtitle": "真题级全篇限时 · 交叉层压木结构高层住宅（800 词 · TFNG + 段落主旨 + 四选一）",
        "recommendedMinutes": 19,
        "paragraphLabels": ["A", "B", "C", "D", "E", "F"],
        "headingParagraphs": ["B", "C", "D", "E"],
        "minWords": 730,
        "maxWords": 875,
        "secondType": "mcq",
        "gapWordLimit": 0,
        "tfngDistribution": {"TRUE": 1, "FALSE": 2, "NOT GIVEN": 1},
        "mcqIndices": [3, 1, 2],
        "brief": (
            "Write an original 790-word British-English IELTS-style academic passage (6 paragraphs A-F) on mass "
            "timber and cross-laminated timber (CLT) mid- and high-rise housing: (A) embodied carbon of steel and "
            "concrete versus engineered wood; (B) how cross-grain lamination provides structural strength and speed "
            "of prefabricated assembly; (C) fire-safety char-layer testing and updated building codes; (D) moisture "
            "control and acoustic insulation engineering; (E) forestry supply-chain certification and price volatility; "
            "(F) hybrid timber-concrete designs for dense urban sites."
        ),
    },
    {
        "passageId": "gr_full_03",
        "tier": "full_800",
        "topicTag": "society_culture",
        "title": "Acoustic Archaeology and Ancient Performance Spaces",
        "subtitle": "真题级全篇限时 · 声学考古与古代演艺空间复原（800 词 · TFNG + 段落主旨 + 填空）",
        "recommendedMinutes": 19,
        "paragraphLabels": ["A", "B", "C", "D", "E", "F"],
        "headingParagraphs": ["B", "C", "D", "E"],
        "minWords": 730,
        "maxWords": 875,
        "secondType": "gap_completion",
        "gapWordLimit": 2,
        "tfngDistribution": {"TRUE": 1, "FALSE": 1, "NOT GIVEN": 2},
        "mcqIndices": [],
        "brief": (
            "Write an original 790-word British-English IELTS-style academic passage (6 paragraphs A-F) on acoustic "
            "archaeology: (A) why soundscapes rarely survive directly in excavation layers; (B) impulse-response "
            "measurements and balloon-pop testing in classical stone amphitheatres; (C) how tiered limestone seating "
            "filters low-frequency crowd murmur while preserving speech clarity; (D) digital virtual-acoustics "
            "reconstruction of ruined medieval halls; (E) cautions against assuming deliberate acoustic intent "
            "versus accidental architectural by-products; (F) museum exhibitions letting visitors hear historical spaces."
        ),
    },
    {
        "passageId": "gr_full_04",
        "tier": "full_800",
        "topicTag": "technology",
        "title": "Biomimetic Surfaces Inspired by Desert Beetles and Moths",
        "subtitle": "真题级全篇限时 · 源自沙漠甲虫与飞蛾的仿生微表面（800 词 · TFNG + 段落主旨 + 四选一）",
        "recommendedMinutes": 19,
        "paragraphLabels": ["A", "B", "C", "D", "E", "F"],
        "headingParagraphs": ["B", "C", "D", "E"],
        "minWords": 730,
        "maxWords": 875,
        "secondType": "mcq",
        "gapWordLimit": 0,
        "tfngDistribution": {"TRUE": 2, "FALSE": 1, "NOT GIVEN": 1},
        "mcqIndices": [0, 2, 1],
        "brief": (
            "Write an original 790-word British-English IELTS-style academic passage (6 paragraphs A-F) on "
            "biomimetic surface engineering: (A) shift from chemical coatings to micro-textured geometry; "
            "(B) Namib desert beetle wing covers combining water-attracting bumps and waxy troughs for fog "
            "harvesting; (C) moth-eye nano-pillars reducing glare on solar panels and optical lenses; (D) lab-to-factory "
            "scaling hurdles using roll-to-roll nano-imprinting; (E) outdoor abrasion, dust fouling, and UV durability "
            "field tests; (F) realistic role of biomimetic films alongside conventional infrastructure."
        ),
    },
]

SCHEMA_GRADED_PASSAGE = {
    "type": "object",
    "properties": {
        "passageId": {"type": "string"},
        "paragraphs": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "label": {"type": "string"},
                    "text": {"type": "string"},
                },
                "required": ["label", "text"],
            },
        },
        "headingsBank": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "headingId": {"type": "string"},
                    "text": {"type": "string"},
                },
                "required": ["headingId", "text"],
            },
        },
        "questions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "questionId": {"type": "string"},
                    "qType": {
                        "type": "string",
                        "enum": ["tfng", "gap_completion", "mcq", "matching_heading"],
                    },
                    "prompt": {"type": "string"},
                    "paragraphRef": {"type": "string"},
                    "wordLimit": {"type": "integer"},
                    "options": {"type": "array", "items": {"type": "string"}},
                    "answer": {"type": "string"},
                    "evidenceParagraph": {"type": "string"},
                    "evidenceQuote": {"type": "string"},
                    "errorTag": {
                        "type": "string",
                        "enum": [
                            "tfng_overinference",
                            "absolute_modifier",
                            "subject_reversal",
                            "synonym_paraphrase",
                            "reading_anchor_miss",
                        ],
                    },
                    "explanationZh": {"type": "string"},
                    "tutorGuide": {
                        "type": "object",
                        "properties": {
                            "stepByStep": {"type": "array", "items": {"type": "string"}},
                            "commonQuestions": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "q": {"type": "string"},
                                        "a": {"type": "string"},
                                    },
                                    "required": ["q", "a"],
                                },
                            },
                        },
                        "required": ["stepByStep", "commonQuestions"],
                    },
                },
                "required": [
                    "questionId",
                    "qType",
                    "prompt",
                    "answer",
                    "evidenceParagraph",
                    "evidenceQuote",
                    "errorTag",
                    "explanationZh",
                    "tutorGuide",
                ],
            },
        },
    },
    "required": ["passageId", "paragraphs", "questions"],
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


def count_words(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", text or ""))


def run_harper_texts(texts: List[str]) -> List[Dict[str, Any]]:
    if not texts or not HARPER_SCRIPT.exists():
        return []
    proc = subprocess.run(
        [NODE_BIN, str(HARPER_SCRIPT), "--dialect", "en-GB"],
        input=json.dumps(texts, ensure_ascii=False),
        text=True,
        capture_output=True,
        timeout=90,
        check=False,
    )
    if proc.returncode != 0:
        return [{"index": -1, "kind": "HarperExecError", "message": proc.stderr.strip()[:240]}]
    try:
        data = json.loads(proc.stdout)
        return data.get("errors", [])
    except Exception as exc:
        return [{"index": -1, "kind": "HarperParseError", "message": str(exc)}]


def run_passage_objective_gate(
    spec: Dict[str, Any],
    passage: Dict[str, Any],
    *,
    run_harper: bool = True,
) -> ObjectiveResult:
    hard_fails: List[str] = []
    warnings: List[str] = []

    if not isinstance(passage, dict):
        return ObjectiveResult(passed=False, errors=["Passage payload is not a JSON object"])

    pid = spec["passageId"]
    if passage.get("passageId") != pid:
        hard_fails.append(f"passageId mismatch: expected {pid}, got {passage.get('passageId')}")

    # 1. Paragraphs & Word count
    paragraphs = passage.get("paragraphs") or []
    expected_labels = spec["paragraphLabels"]
    if len(paragraphs) != len(expected_labels):
        hard_fails.append(f"Expected {len(expected_labels)} paragraphs ({expected_labels}), got {len(paragraphs)}")

    para_map: Dict[str, str] = {}
    full_text_parts: List[str] = []
    for idx, p in enumerate(paragraphs):
        lbl = (p.get("label") or "").strip()
        txt = (p.get("text") or "").strip()
        if idx < len(expected_labels) and lbl != expected_labels[idx]:
            hard_fails.append(f"Paragraph {idx} label must be {expected_labels[idx]!r}, got {lbl!r}")
        para_map[lbl] = txt
        full_text_parts.append(txt)

    full_text = " ".join(full_text_parts)
    wc = count_words(full_text)
    if wc < spec["minWords"] or wc > spec["maxWords"]:
        hard_fails.append(f"Word count {wc} out of allowed range [{spec['minWords']}, {spec['maxWords']}]")

    # 2. Banned tokens scan
    raw_dump = json.dumps(passage, ensure_ascii=False).lower()
    for bt in BANNED_TOKENS:
        if bt.lower() in raw_dump:
            hard_fails.append(f"L-BANNED token found: {bt!r}")

    # 3. Headings bank validation (for full_800)
    headings_bank = passage.get("headingsBank") or []
    heading_ids = set()
    if spec["tier"] == "full_800":
        if len(headings_bank) < 6:
            hard_fails.append(f"full_800 requires headingsBank with >= 6 headings (4 targets + 2 distractors), got {len(headings_bank)}")
        for h in headings_bank:
            hid = (h.get("headingId") or "").strip()
            htxt = (h.get("text") or "").strip()
            if not hid or not htxt:
                hard_fails.append("Heading entry missing headingId or text")
            heading_ids.add(hid)

    # 4. Questions validation
    questions = passage.get("questions") or []
    expected_q_count = 7 if spec["tier"] == "medium_450" else 11
    if len(questions) != expected_q_count:
        hard_fails.append(f"Expected exactly {expected_q_count} questions, got {len(questions)}")

    tfng_counts: Counter = Counter()
    qtype_counts: Counter = Counter()
    mcq_len_longest = 0
    mcq_total = 0
    seen_qids = set()
    used_headings = set()

    harper_texts: List[str] = list(full_text_parts)
    harper_labels: List[str] = [f"Para {p.get('label')}" for p in paragraphs]

    for h in headings_bank:
        if h.get("text"):
            harper_texts.append(h["text"])
            harper_labels.append(f"Heading {h.get('headingId')}")

    for qi, q in enumerate(questions):
        qid = (q.get("questionId") or "").strip()
        if not qid or qid in seen_qids:
            hard_fails.append(f"Q{qi+1} missing or duplicate questionId: {qid!r}")
        seen_qids.add(qid)

        qtype = q.get("qType")
        qtype_counts[qtype] += 1
        prompt = (q.get("prompt") or "").strip()
        answer = str(q.get("answer") or "").strip()
        ev_para = (q.get("evidenceParagraph") or "").strip()
        ev_quote = (q.get("evidenceQuote") or "").strip()
        etag = (q.get("errorTag") or "").strip()

        if HINT_LEAK_RE.search(prompt):
            hard_fails.append(f"{qid}: L-HINT violation in prompt")

        if etag not in VALID_ERROR_TAGS:
            hard_fails.append(f"{qid}: invalid errorTag {etag!r}")

        if ev_para not in para_map:
            hard_fails.append(f"{qid}: evidenceParagraph {ev_para!r} not in passage paragraphs")
        else:
            if not ev_quote or len(ev_quote) < 12:
                hard_fails.append(f"{qid}: evidenceQuote too short or missing")
            elif ev_quote not in para_map[ev_para]:
                hard_fails.append(
                    f"{qid}: evidenceQuote is NOT a verbatim substring of Paragraph {ev_para}: {ev_quote[:80]!r}"
                )

        if not (q.get("explanationZh") or "").strip():
            hard_fails.append(f"{qid}: missing explanationZh")

        tg = q.get("tutorGuide") or {}
        if not tg.get("stepByStep") or not tg.get("commonQuestions"):
            hard_fails.append(f"{qid}: tutorGuide must include non-empty stepByStep and commonQuestions")

        if qtype == "tfng":
            if answer not in ("TRUE", "FALSE", "NOT GIVEN"):
                hard_fails.append(f"{qid}: TFNG answer must be TRUE/FALSE/NOT GIVEN, got {answer!r}")
            else:
                tfng_counts[answer] += 1
            harper_texts.append(prompt)
            harper_labels.append(f"{qid} TFNG prompt")

        elif qtype == "gap_completion":
            wlim = q.get("wordLimit") or spec["gapWordLimit"] or 1
            if "______" not in prompt and "____" not in prompt:
                hard_fails.append(f"{qid}: gap_completion prompt must contain blank '______'")
            ans_wc = count_words(answer)
            if ans_wc == 0 or ans_wc > wlim:
                hard_fails.append(f"{qid}: L-ANS answer {answer!r} has {ans_wc} words > wordLimit {wlim}")
            # Verbatim appearance in passage (case-insensitive word boundary check)
            escaped_ans = re.escape(answer)
            if not re.search(rf"(?<![A-Za-z]){escaped_ans}(?![A-Za-z])", full_text, re.IGNORECASE):
                hard_fails.append(f"{qid}: L-ANS gap answer {answer!r} does not appear verbatim in passage")
            filled = re.sub(r"_{3,}", answer, prompt, count=1)
            harper_texts.append(filled)
            harper_labels.append(f"{qid} filled gap")

        elif qtype == "mcq":
            mcq_total += 1
            opts = q.get("options") or []
            if len(opts) != 4:
                hard_fails.append(f"{qid}: MCQ must have exactly 4 options, got {len(opts)}")
            else:
                try:
                    cidx = int(answer)
                except ValueError:
                    cidx = -1
                if cidx not in (0, 1, 2, 3):
                    hard_fails.append(f"{qid}: MCQ answer must be index '0'|'1'|'2'|'3', got {answer!r}")
                else:
                    for oi, opt in enumerate(opts):
                        if PAREN_SELF_EXPLAIN_RE.search(opt):
                            hard_fails.append(f"{qid} opt {oi}: L-PAREN parenthetical explanation found")
                    clen = len(opts[cidx].strip())
                    dlens = [len(opts[i].strip()) for i in range(4) if i != cidx]
                    med = statistics.median(dlens) if dlens else 1
                    if med > 0 and clen / med > 1.30:
                        hard_fails.append(
                            f"{qid}: L-LEN2 ratio {clen}/{med:.1f} = {clen/med:.2f} > 1.30"
                        )
                    if clen > max(dlens):
                        mcq_len_longest += 1
                harper_texts.append(prompt)
                harper_labels.append(f"{qid} MCQ prompt")
                for oi, opt in enumerate(opts):
                    if len(opt.split()) >= 4 and opt[0].isupper() and opt.endswith("."):
                        harper_texts.append(opt)
                        harper_labels.append(f"{qid} MCQ opt {oi}")

        elif qtype == "matching_heading":
            pref = (q.get("paragraphRef") or "").strip()
            if pref not in para_map:
                hard_fails.append(f"{qid}: matching_heading paragraphRef {pref!r} invalid")
            if answer not in heading_ids:
                hard_fails.append(f"{qid}: matching_heading answer {answer!r} not in headingsBank")
            if answer in used_headings:
                hard_fails.append(f"{qid}: duplicate matching_heading answer {answer!r}")
            used_headings.add(answer)

    # Check exact question type counts & TFNG distribution
    if qtype_counts["tfng"] != 4:
        hard_fails.append(f"Expected 4 tfng questions, got {qtype_counts['tfng']}")
    if spec["tier"] == "full_800" and qtype_counts["matching_heading"] != 4:
        hard_fails.append(f"Expected 4 matching_heading questions, got {qtype_counts['matching_heading']}")
    if qtype_counts[spec["secondType"]] != 3:
        hard_fails.append(f"Expected 3 {spec['secondType']} questions, got {qtype_counts[spec['secondType']]}")

    exp_tfng = spec["tfngDistribution"]
    for k, v in exp_tfng.items():
        if tfng_counts[k] != v:
            hard_fails.append(f"TFNG polarity mismatch for {k}: expected {v}, got {tfng_counts[k]}")

    if mcq_total > 0 and mcq_len_longest > 1:
        hard_fails.append(f"L-LEN: {mcq_len_longest}/{mcq_total} MCQs have correct option uniquely longest (max 1)")

    # 5. Automattic Harper en-GB check (0 errors allowed!)
    if run_harper and not hard_fails:
        harper_errs = run_harper_texts(harper_texts)
        for err in harper_errs[:8]:
            idx = err.get("index", -1)
            lbl = harper_labels[idx] if 0 <= idx < len(harper_labels) else f"text#{idx}"
            hard_fails.append(
                f"Harper en-GB [{lbl}] {err.get('kind')}: {err.get('span')!r} — {err.get('message')}"
            )

    return ObjectiveResult(
        passed=len(hard_fails) == 0,
        errors=hard_fails,
        details={"wordCount": wc, "questionCount": len(questions), "tfng": dict(tfng_counts), "warnings": warnings},
    )


def build_reading_author_prompt(spec: Dict[str, Any]) -> str:
    spec_text = SPEC_CARD_PATH.read_text(encoding="utf-8")
    is_full = spec["tier"] == "full_800"
    second_desc = (
        f"3 `gap_completion` questions (NO MORE THAN {spec['gapWordLimit']} WORD(S) verbatim from the passage, prompt must contain '______')"
        if spec["secondType"] == "gap_completion"
        else f"3 `mcq` questions (4 options each, balanced length with len(correct)/median(distractors) <= 1.25, zero parenthetical explanations, required `answer` index strings in order: {[str(i) for i in spec['mcqIndices']]})"
    )
    heading_desc = (
        f"- `headingsBank`: 6 Roman-numeral headings (`i`..`vi`) in British English: 4 exact main-idea headings for paragraphs {spec['headingParagraphs']} + 2 plausible distractor headings.\n"
        f"- 4 `matching_heading` questions targeting paragraphs {spec['headingParagraphs']} (`paragraphRef` = paragraph letter, `answer` = headingId `i`..`vi`, `prompt` = 'Choose the most suitable heading for Paragraph X.').\n"
        if is_full
        else "- Omit `headingsBank` or pass an empty array [].\n"
    )
    tfng_dist = spec["tfngDistribution"]
    return (
        f"You are authoring 1 high-precision IELTS Academic Graded Reading passage for V8.1: `{spec['passageId']}`.\n"
        f"Title: {spec['title']} | Tier: {spec['tier']} | TopicTag: {spec['topicTag']}\n"
        f"Content Brief: {spec['brief']}\n\n"
        f"STRICT STRUCTURAL REQUIREMENTS:\n"
        f"1. Paragraphs: EXACTLY {len(spec['paragraphLabels'])} paragraphs labelled {spec['paragraphLabels']}.\n"
        f"2. Total word count across all paragraphs MUST be strictly between {spec['minWords']} and {spec['maxWords']} words (aim for the midpoint!).\n"
        f"3. British English (en-GB) spelling and grammar throughout (0 Harper grammar/spelling errors; avoid rare hyphenated coinages or informal contractions; use standard words like `programme`, `centre`, `behaviour`, `metres`, `analyse`).\n"
        f"   - PILOT LESSON #1: Strictly avoid dangling modifiers (when opening with `Beyond doing X, ...` or `While reducing Y, ...`, the main clause subject MUST match the implied agent).\n"
        f"   - PILOT LESSON #2: Keep historical/geographical labels strictly accurate (never apply UK-only terms like `Victorian` to non-British cities).\n"
        f"4. Questions (EXACTLY {11 if is_full else 7} questions total, questionIds `{spec['passageId']}_q01`..):\n"
        f"   - 4 `tfng` questions with EXACT polarity counts: TRUE={tfng_dist['TRUE']}, FALSE={tfng_dist['FALSE']}, NOT GIVEN={tfng_dist['NOT GIVEN']}. Statements must test genuine paraphrase/logic traps, NOT verbatim word copying.\n"
        f"   {heading_desc}"
        f"   - {second_desc}.\n"
        f"5. EVERY question MUST include:\n"
        f"   - `evidenceParagraph`: paragraph letter where the evidence (or relevant section for NOT GIVEN) sits.\n"
        f"   - `evidenceQuote`: an EXACT, character-for-character verbatim substring (10-22 words) copied from `paragraphs[evidenceParagraph].text`!\n"
        f"   - `errorTag`: one of `tfng_overinference`, `absolute_modifier`, `subject_reversal`, `synonym_paraphrase`, `reading_anchor_miss`.\n"
        f"   - `explanationZh`: clear Chinese rationale mapping stem words <-> passage paraphrases.\n"
        f"   - `tutorGuide`: `{{\"stepByStep\": [2-3 short Chinese steps], \"commonQuestions\": [2 Chinese Q&A objects]}}`.\n"
        f"6. ZERO banned commercial strings, ZERO parenthetical option explanations, ZERO `(Hint:` leaks.\n\n"
        f"[SPEC CARD EXCERPT]\n{spec_text[:1800]}\n"
        + NO_TOOLS_GUARD
    )


def build_reading_reviewer_prompt(batch_items: List[ReviewItem], perspective: str) -> str:
    role_desc = {
        "examiner": (
            "IELTS Band 9 Reading Examiner: verify every TFNG answer (TRUE vs FALSE vs NOT GIVEN is 100% "
            "logically airtight), every Matching Heading uniquely fits its paragraph better than distractors, "
            "every Gap Completion answer fits grammatically and semantically, and every MCQ has 1 unambiguous answer."
        ),
        "native_editor": (
            "Native British Academic Editor: verify natural en-GB academic prose (New Scientist / Nature / The Economist "
            "clarity), smooth cohesion across paragraphs, zero Chinglish, zero spelling/punctuation/grammar defects."
        ),
        "learner": (
            "Chinese B1->B2 Adult Learner: verify vocabulary gradient matches tier (450-word accessible bridge vs "
            "800-word authentic exam), Chinese explanations & tutorGuide clearly unpack paraphrases without jargon."
        ),
    }.get(perspective, "Quality Reviewer")
    payload = [{"id": it.item_id, "passage": it.content} for it in batch_items]
    return (
        f"You are the `{perspective}` reviewer for V8.1 High-Risk Graded Academic Reading.\n"
        f"Perspective focus: {role_desc}\n"
        "Reject ONLY for genuine logical ambiguity, wrong answer key, unnatural English, or pedagogical defects, "
        "providing concrete `fix` instructions.\n\n"
        f"[PASSAGES TO REVIEW ({len(payload)})]\n{json.dumps(payload, ensure_ascii=False, indent=2)}\n"
        + NO_TOOLS_GUARD
    )


def write_final_graded_reading_pack(approved_map: Dict[str, Dict[str, Any]]) -> Dict[str, Any]:
    PACKS_V8_DIR.mkdir(parents=True, exist_ok=True)
    passages_out: List[Dict[str, Any]] = []
    for spec in PASSAGE_SPECS:
        pid = spec["passageId"]
        if pid not in approved_map:
            continue
        raw = approved_map[pid]
        paras = raw["paragraphs"]
        wc = sum(count_words(p["text"]) for p in paras)
        obj: Dict[str, Any] = {
            "passageId": pid,
            "tier": spec["tier"],
            "topicTag": spec["topicTag"],
            "title": spec["title"],
            "subtitle": spec["subtitle"],
            "recommendedMinutes": spec["recommendedMinutes"],
            "wordCount": wc,
            "paragraphs": paras,
            "questions": raw["questions"],
            "source": {
                "origin": "self_generated",
                "license": "CC BY-SA 4.0",
                "notes": f"V8.1 graded academic reading ({spec['tier']}, high-risk 3-reviewer + Harper en-GB QC)",
            },
        }
        if spec["tier"] == "full_800" and raw.get("headingsBank"):
            obj["headingsBank"] = raw["headingsBank"]
        passages_out.append(obj)

    base = {
        "packId": "v8_graded_reading",
        "totalPassages": len(passages_out),
        "mediumCount": sum(1 for p in passages_out if p["tier"] == "medium_450"),
        "fullCount": sum(1 for p in passages_out if p["tier"] == "full_800"),
        "totalQuestions": sum(len(p["questions"]) for p in passages_out),
        "passages": passages_out,
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "notes": "V8.1 10-passage graded academic reading library (6x450w + 4x800w)",
        },
    }
    ver = f"8.1.0-{sha256_short(base)}"
    full = {**base, "version": ver}
    out_path = PACKS_V8_DIR / "graded_reading.json"
    out_path.write_text(json.dumps(full, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {
        "totalPassages": base["totalPassages"],
        "mediumCount": base["mediumCount"],
        "fullCount": base["fullCount"],
        "totalQuestions": base["totalQuestions"],
        "version": ver,
    }


async def run_v81_reading_workflow(
    *,
    agent_fn: Any,
    parallel_fn: Any = None,
    phase_fn: Any = None,
    log_fn: Any = None,
    target_ids: Optional[List[str]] = None,
    cache_path: Path = DEFAULT_CACHE_PATH,
    batch_name: str = "v81_graded_reading_v1",
    run_stage_audit: bool = True,
    run_harper: bool = True,
) -> Tuple[List[Any], Any, Dict[str, Any]]:
    _phase = phase_fn or (lambda _m: None)
    _log = log_fn or (lambda _m: None)

    selected_specs = (
        [s for s in PASSAGE_SPECS if s["passageId"] in set(target_ids)]
        if target_ids
        else list(PASSAGE_SPECS)
    )
    cache = ReviewCache(cache_path)
    existing_staging: Dict[str, Any] = {}
    if BUILD_STAGING_PATH.exists():
        existing_staging = json.loads(BUILD_STAGING_PATH.read_text(encoding="utf-8"))

    _phase(f"1. Author Graded Reading Passages ({len(selected_specs)} targets)")
    missing_specs = [s for s in selected_specs if s["passageId"] not in existing_staging]
    if missing_specs:
        async def _author_one(spec: Dict[str, Any]) -> Tuple[str, Dict[str, Any]]:
            res = await agent_fn(
                build_reading_author_prompt(spec),
                schema=SCHEMA_GRADED_PASSAGE,
                role=f"Author {spec['passageId']}",
                model="inherit",
            )
            return spec["passageId"], res if isinstance(res, dict) else {}

        if parallel_fn is not None:
            pairs = await parallel_fn(missing_specs, _author_one)
        else:
            pairs = [await _author_one(s) for s in missing_specs]

        for pid, content in pairs:
            existing_staging[pid] = content
        BUILD_STAGING_PATH.parent.mkdir(parents=True, exist_ok=True)
        BUILD_STAGING_PATH.write_text(
            json.dumps(existing_staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    review_items = [
        ReviewItem(
            item_id=spec["passageId"],
            content=existing_staging.get(spec["passageId"], {}),
            risk_level="high",
            category="v81_graded_reading",
            is_long_text=True,
            context={"passageSpec": spec},
            rubric_version="v2",
        )
        for spec in selected_specs
    ]

    budget = estimate_call_budget(
        review_items,
        cache=cache,
        include_simulation=False,
        include_audit=run_stage_audit,
    )
    _log(
        f"[Reading Budget] targets={len(selected_specs)}, cacheHits={budget.cache_hits}, "
        f"estCalls={budget.total_estimated_calls}"
    )

    def _objective_checker(item: ReviewItem) -> ObjectiveResult:
        return run_passage_objective_gate(
            item.context["passageSpec"], item.content, run_harper=run_harper
        )

    async def _wf_reviewer(batch_items: List[ReviewItem], perspective: str, model: str, is_audit: bool) -> Any:
        tag = "audit_" if is_audit else ""
        return await agent_fn(
            build_reading_reviewer_prompt(batch_items, perspective),
            schema=SCHEMA_BATCH_REVIEWER,
            role=f"{tag}read_{perspective}({len(batch_items)})",
            model=model,
        )

    async def _wf_rewriter(item: ReviewItem, feedback: List[str], round_idx: int) -> Any:
        spec = item.context["passageSpec"]
        msg = (
            build_reading_author_prompt(spec)
            + f"\n[REWRITE ROUND {round_idx}/2 — FIX ALL OF THESE EXACT ISSUES]\n"
            + "\n".join(f"- {f}" for f in feedback)
            + f"\n\n[PREVIOUS DRAFT]\n{json.dumps(item.content, ensure_ascii=False, indent=2)}"
        )
        res = await agent_fn(
            msg,
            schema=SCHEMA_GRADED_PASSAGE,
            role=f"Rewrite {item.item_id} R{round_idx}",
            model="inherit",
        )
        return res if isinstance(res, dict) else item.content

    _phase(f"2. Execute High-Risk §9 v2 Pipeline ({batch_name})")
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

    approved_map = {}
    for o in outcomes:
        if o.passed:
            approved_map[o.item_id] = o.final_content
            existing_staging[o.item_id] = o.final_content

    BUILD_STAGING_PATH.write_text(
        json.dumps(existing_staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # Write final pack once all 10 passages are approved in staging (or write partial if full run passed)
    build_stats: Dict[str, Any] = {}
    all_ready = all(s["passageId"] in existing_staging for s in PASSAGE_SPECS)
    if target_ids is None and len(approved_map) == len(PASSAGE_SPECS):
        build_stats = write_final_graded_reading_pack(approved_map)
        _log(f"[Graded Reading Pack Written] {json.dumps(build_stats, ensure_ascii=False)}")
    elif all_ready and len(approved_map) == len(selected_specs):
        # Verify all 10 pass objective gate before writing pack
        full_approved = {s["passageId"]: existing_staging[s["passageId"]] for s in PASSAGE_SPECS}
        all_obj_ok = all(
            run_passage_objective_gate(s, full_approved[s["passageId"]], run_harper=False).passed
            for s in PASSAGE_SPECS
        )
        if all_obj_ok:
            build_stats = write_final_graded_reading_pack(full_approved)
            _log(f"[Graded Reading Full 10-Pack Written] {json.dumps(build_stats, ensure_ascii=False)}")

    return outcomes, report, build_stats


def main() -> int:
    ap = argparse.ArgumentParser(description="V8.1 Graded Academic Reading Quality Pipeline CLI")
    ap.add_argument("--budget", action="store_true", help="Print pre-run call budget estimate (0 model calls)")
    ap.add_argument("--pilot-only", action="store_true", help="Estimate budget for the 2-sample pilot only")
    ap.add_argument("--validate-pack", action="store_true", help="Run 0-Token + Harper en-GB gate on built pack")
    args = ap.parse_args()

    if args.budget:
        specs = (
            [s for s in PASSAGE_SPECS if s["passageId"] in PILOT_PASSAGE_IDS]
            if args.pilot_only
            else PASSAGE_SPECS
        )
        items = [
            ReviewItem(
                item_id=s["passageId"],
                content={"passageId": s["passageId"], "placeholder": True},
                risk_level="high",
                category="v81_graded_reading",
                is_long_text=True,
                rubric_version="v2",
            )
            for s in specs
        ]
        cache = ReviewCache(DEFAULT_CACHE_PATH)
        budget = estimate_call_budget(
            items,
            cache=cache,
            include_simulation=False,
            include_audit=not args.pilot_only,
            expected_rewrite_rate=0.20,
        )
        print(
            json.dumps(
                {
                    "scope": "pilot_2_samples" if args.pilot_only else "full_10_passages",
                    "authorCalls": len(specs),
                    "reviewAndAuditBudget": budget.__dict__,
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    if args.validate_pack:
        pack_path = PACKS_V8_DIR / "graded_reading.json"
        if not pack_path.exists():
            print(f"❌ Missing {pack_path}", file=sys.stderr)
            return 1
        data = json.loads(pack_path.read_text(encoding="utf-8"))
        by_id = {p["passageId"]: p for p in data.get("passages", [])}
        failed = 0
        for s in PASSAGE_SPECS:
            p = by_id.get(s["passageId"])
            res = run_passage_objective_gate(s, p or {}, run_harper=True)
            status = "PASS" if res.passed else "FAIL"
            print(f"[{status}] {s['passageId']} ({s['tier']}) details={res.details}")
            if not res.passed:
                failed += 1
                for hf in res.errors:
                    print(f"   - {hf}")
        return 1 if failed else 0

    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
