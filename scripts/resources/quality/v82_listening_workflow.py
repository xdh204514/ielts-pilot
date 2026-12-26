#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.2 IELTS Academic Listening Part 3/4 Coherent Passages (6 Passages MVP) Quality Workflow.

Strictly enforces V8 §8.1 4 QA Quota Guardrails:
  - 3 Part 3 two-speaker academic dialogues (`al_p3_01`..`al_p3_03`, attitude shift & distractor traps)
  - 3 Part 4 academic lecture monologues (`al_p4_01`..`al_p4_03`, discourse signposts & verbatim gaps)
  - Zero re-auditing of legacy packs (0 Token)
  - Risk Tier = `high` (3 independent strong reviewers: examiner, native_editor, learner)
    + 0-Token Objective Gate (word count, Harper en-GB == 0, verbatim evidenceQuote,
      verbatim single-word gap answers, L-LEN/L-LEN2/L-PAREN/L-HINT/L-BANNED)
    + Guardrail #3 small-batch stage audit (20% / min 3 passages)
    + Guardrail #4 MANDATORY 2-sample pilot (`al_p3_01` + `al_p4_01`) BEFORE batching remaining 4!

CLI Usage (0 model calls):
  python3 scripts/resources/quality/v82_listening_workflow.py --budget
  python3 scripts/resources/quality/v82_listening_workflow.py --budget --pilot-only
  python3 scripts/resources/quality/v82_listening_workflow.py --validate-pack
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
SPEC_CARD_PATH = ROOT / "scripts" / "resources" / "quality" / "specs" / "v82_academic_listening_spec.md"
BUILD_STAGING_PATH = ROOT / "scripts" / "resources" / "build" / "v82_academic_listening_staging.json"
PACKS_V8_DIR = ROOT / "web" / "public" / "packs" / "v8"
REVIEW_OUT_ROOT = ROOT / "scripts" / "resources" / "review"
NODE_BIN = "/tmp/node22/bin/node" if Path("/tmp/node22/bin/node").exists() else "node"

BANNED_TOKENS = [
    "538", "179", "1420", "1,420", "4480", "4,480",
    "王陆", "刘洪波", "顾家北", "剑桥真题", "etymonline",
]
PAREN_SELF_EXPLAIN_RE = re.compile(r"[（(][^）)]{4,}[）)]")
HINT_LEAK_RE = re.compile(r"\(Hint:|找.{0,8}原词", re.IGNORECASE)

VALID_ERROR_TAGS = {
    "listening_distractor",
    "listening_wordlimit",
    "plural_omission",
    "double_consonant",
    "silent_letter",
    "synonym_paraphrase",
}

NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any file/shell/search tools. Do NOT read any workspace files. "
    "Work ONLY from this prompt and call `finish` directly with the required JSON.\n"
)

PILOT_PASSAGE_IDS = ("al_p3_01", "al_p4_01")

PASSAGE_SPECS: List[Dict[str, Any]] = [
    # ---- 3 × Part 3 Academic Dialogues (2 speakers, 3 MCQ + 2 single-word gap) ----
    {
        "passageId": "al_p3_01",
        "part": "part3",
        "topicTag": "environment",
        "title": "Estuary Microplastic Fieldwork Review",
        "subtitle": "Part 3 学术讨论 · 河口微塑料田野采样复盘（双人态度转向 · 3 选择 + 2 填空）",
        "recommendedMinutes": 6,
        "minWords": 230,
        "maxWords": 380,
        "minTurns": 6,
        "speakers": [
            {"id": "A", "role": "Hannah (Postgraduate Student)", "accent": "UK", "voice": "bf_isabella"},
            {"id": "B", "role": "Oliver (Lab Partner)", "accent": "UK", "voice": "bm_george"},
        ],
        "mcqCount": 3,
        "mcqOptionsCount": 3,
        "mcqIndices": [0, 1, 2],
        "gapCount": 2,
        "brief": (
            "Write a realistic 290-word British-English IELTS Part 3 dialogue (8-10 turns) between Hannah (A) and "
            "Oliver (B) reviewing their coastal estuary microplastic sampling project. Include clear IELTS distractors "
            "where one student proposes an initial method or explanation and the other revises or rejects it before "
            "they agree on sampling depth, sediment filtration, and visual presentation for their seminar."
        ),
    },
    {
        "passageId": "al_p3_02",
        "part": "part3",
        "topicTag": "education",
        "title": "Designing a Peer-Mentoring Pilot for First-Year Students",
        "subtitle": "Part 3 学术讨论 · 大学新生同伴辅导方案设计（双人协商修正 · 3 选择 + 2 填空）",
        "recommendedMinutes": 6,
        "minWords": 230,
        "maxWords": 380,
        "minTurns": 6,
        "speakers": [
            {"id": "A", "role": "Dr Patel (Academic Tutor)", "accent": "UK", "voice": "bf_isabella"},
            {"id": "B", "role": "Liam (Education Student)", "accent": "UK", "voice": "bm_george"},
        ],
        "mcqCount": 3,
        "mcqOptionsCount": 3,
        "mcqIndices": [1, 2, 0],
        "gapCount": 2,
        "brief": (
            "Write a realistic 290-word British-English IELTS Part 3 tutorial dialogue (8-10 turns) between tutor "
            "Dr Patel (A) and student Liam (B) evaluating his draft proposal for a first-year university peer-mentoring "
            "scheme. Include self-corrections and attitude contrasts regarding mentor training, matching criteria, "
            "attendance tracking, and feedback questionnaires."
        ),
    },
    {
        "passageId": "al_p3_03",
        "part": "part3",
        "topicTag": "technology",
        "title": "Evaluating Low-Power Sensors for Historic Timber Roofs",
        "subtitle": "Part 3 学术讨论 · 古建筑木结构湿度传感器评估（观点分歧与共识 · 3 选择 + 2 填空）",
        "recommendedMinutes": 6,
        "minWords": 230,
        "maxWords": 380,
        "minTurns": 6,
        "speakers": [
            {"id": "A", "role": "Chloe (Architecture Student)", "accent": "UK", "voice": "bf_isabella"},
            {"id": "B", "role": "Daniel (Engineering Student)", "accent": "US", "voice": "am_puck"},
        ],
        "mcqCount": 3,
        "mcqOptionsCount": 3,
        "mcqIndices": [2, 0, 1],
        "gapCount": 2,
        "brief": (
            "Write a realistic 290-word British-English IELTS Part 3 dialogue (8-10 turns) between Chloe (A, UK) and "
            "Daniel (B, US) comparing wireless humidity sensors for monitoring historic cathedral timber roofs. "
            "Include clear distractors around battery longevity, installation adhesives, calibration frequency, "
            "and museum curator concerns."
        ),
    },
    # ---- 3 × Part 4 Academic Monologues (1 UK lecturer, 3 single-word gap + 2 4-opt MCQ) ----
    {
        "passageId": "al_p4_01",
        "part": "part4",
        "topicTag": "city_housing",
        "title": "Reclaiming Abandoned Railway Viaducts as Urban Greenways",
        "subtitle": "Part 4 学术独白 · 废弃铁路高架桥改造为城市绿道（路标词精听 · 3 填空 + 2 选择）",
        "recommendedMinutes": 7,
        "minWords": 250,
        "maxWords": 400,
        "minTurns": 5,
        "speakers": [
            {"id": "NARRATOR", "role": "Urban Planning Lecturer", "accent": "UK", "voice": "bm_george"},
        ],
        "mcqCount": 2,
        "mcqOptionsCount": 4,
        "mcqIndices": [0, 2],
        "gapCount": 3,
        "brief": (
            "Write a coherent 310-word British-English IELTS Part 4 university lecture (6-8 paragraphs/turns) on "
            "converting disused nineteenth-century railway viaducts into elevated urban parks. Use clear spoken "
            "signposts (turning now to, crucially, however, in contrast) covering structural waterproofing, "
            "native biodiversity corridors, acoustic shielding, and local housing affordability concerns."
        ),
    },
    {
        "passageId": "al_p4_02",
        "part": "part4",
        "topicTag": "health",
        "title": "Acoustic Architecture and Patient Recovery in Modern Clinics",
        "subtitle": "Part 4 学术独白 · 声学建筑设计与诊所患者康复（因果转折精听 · 3 填空 + 2 选择）",
        "recommendedMinutes": 7,
        "minWords": 250,
        "maxWords": 400,
        "minTurns": 5,
        "speakers": [
            {"id": "NARRATOR", "role": "Environmental Health Lecturer", "accent": "UK", "voice": "bf_isabella"},
        ],
        "mcqCount": 2,
        "mcqOptionsCount": 4,
        "mcqIndices": [1, 3],
        "gapCount": 3,
        "brief": (
            "Write a coherent 310-word British-English IELTS Part 4 university lecture (6-8 turns) on how hospital "
            "acoustic design influences patient stress hormones, sleep continuity, and staff fatigue. Include explicit "
            "signposts covering ceiling absorbers, alarm fatigue, decentralised nursing stations, and measurable "
            "recovery outcomes."
        ),
    },
    {
        "passageId": "al_p4_03",
        "part": "part4",
        "topicTag": "society_culture",
        "title": "Community Tool Libraries and the Circular Neighbourhood Economy",
        "subtitle": "Part 4 学术独白 · 社区工具图书馆与循环邻里经济（实证案例精听 · 3 填空 + 2 选择）",
        "recommendedMinutes": 7,
        "minWords": 250,
        "maxWords": 400,
        "minTurns": 5,
        "speakers": [
            {"id": "NARRATOR", "role": "Sociology Lecturer", "accent": "UK", "voice": "bm_george"},
        ],
        "mcqCount": 2,
        "mcqOptionsCount": 4,
        "mcqIndices": [2, 1],
        "gapCount": 3,
        "brief": (
            "Write a coherent 310-word British-English IELTS Part 4 university lecture (6-8 turns) examining "
            "community tool libraries that lend household drills, ladders, and repair kits. Include spoken signposts "
            "covering membership models, maintenance volunteers, skill-sharing workshops, and barriers to scaling "
            "in rural districts."
        ),
    },
]

SCHEMA_LISTENING_PASSAGE = {
    "type": "object",
    "properties": {
        "passageId": {"type": "string"},
        "part": {"type": "string", "enum": ["part3", "part4"]},
        "topicTag": {"type": "string"},
        "title": {"type": "string"},
        "subtitle": {"type": "string"},
        "recommendedMinutes": {"type": "integer"},
        "script": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "turnId": {"type": "string"},
                    "speaker": {"type": "string"},
                    "text": {"type": "string"},
                },
                "required": ["turnId", "speaker", "text"],
            },
        },
        "questions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "questionId": {"type": "string"},
                    "qType": {"type": "string", "enum": ["mcq", "gap_completion"]},
                    "prompt": {"type": "string"},
                    "wordLimit": {"type": "integer"},
                    "options": {"type": "array", "items": {"type": "string"}},
                    "answer": {"type": "string"},
                    "evidenceTurnIndex": {"type": "integer"},
                    "evidenceQuote": {"type": "string"},
                    "distractorNoteZh": {"type": "string"},
                    "errorTag": {"type": "string"},
                    "explanationZh": {"type": "string"},
                    "tutorGuide": {
                        "type": "object",
                        "properties": {
                            "plainAnalogy": {"type": "string"},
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
                    "evidenceTurnIndex",
                    "evidenceQuote",
                    "distractorNoteZh",
                    "errorTag",
                    "explanationZh",
                    "tutorGuide",
                ],
            },
        },
    },
    "required": ["passageId", "part", "topicTag", "title", "subtitle", "recommendedMinutes", "script", "questions"],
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


def count_words(text: str) -> int:
    return len(re.findall(r"[A-Za-z]+(?:['’-][A-Za-z]+)*", text or ""))


def run_harper_texts(texts: List[str]) -> List[Dict[str, Any]]:
    if not texts:
        return []
    payload = [{"id": f"t_{i}", "text": t} for i, t in enumerate(texts)]
    proc = subprocess.run(
        [NODE_BIN, str(HARPER_SCRIPT), "--dialect", "British"],
        input=json.dumps(payload, ensure_ascii=False),
        text=True,
        capture_output=True,
        check=True,
        timeout=60,
    )
    data = json.loads(proc.stdout)
    issues: List[Dict[str, Any]] = []
    for row in data.get("results", []):
        idx = int(str(row.get("id", "t_0")).split("_")[-1])
        for lint in row.get("lints", []):
            issues.append(
                {
                    "index": idx,
                    "kind": lint.get("kind", "Harper"),
                    "span": lint.get("span", ""),
                    "message": lint.get("message", ""),
                }
            )
    return issues


def run_listening_objective_gate(
    spec: Dict[str, Any],
    content: Dict[str, Any],
    run_harper: bool = True,
) -> ObjectiveResult:
    hard_fails: List[str] = []
    warnings: List[str] = []

    blob = json.dumps(content, ensure_ascii=False).lower()
    for bt in BANNED_TOKENS:
        if bt.lower() in blob:
            hard_fails.append(f"L-BANNED: contains forbidden token {bt!r}")

    script = content.get("script") or []
    allowed_speakers = {s["id"] for s in spec["speakers"]}
    if len(script) < spec["minTurns"]:
        hard_fails.append(f"Too few script turns: {len(script)} < {spec['minTurns']}")

    seen_speakers = set()
    turn_texts: List[str] = []
    harper_texts: List[str] = []
    harper_labels: List[str] = []

    for ti, turn in enumerate(script):
        spk = (turn.get("speaker") or "").strip()
        txt = (turn.get("text") or "").strip()
        if spk not in allowed_speakers:
            hard_fails.append(f"Turn {ti}: invalid speaker {spk!r} (expected {sorted(allowed_speakers)})")
        seen_speakers.add(spk)
        if not txt or count_words(txt) < 8:
            hard_fails.append(f"Turn {ti}: text too short")
        turn_texts.append(txt)
        harper_texts.append(txt)
        harper_labels.append(f"Turn {ti} ({spk})")

    if len(seen_speakers) < len(allowed_speakers):
        hard_fails.append(f"Missing speakers: expected {sorted(allowed_speakers)}, got {sorted(seen_speakers)}")

    total_wc = sum(count_words(t) for t in turn_texts)
    if total_wc < spec["minWords"] or total_wc > spec["maxWords"]:
        hard_fails.append(f"Total word count {total_wc} outside [{spec['minWords']}, {spec['maxWords']}]")

    questions = content.get("questions") or []
    expected_q_total = spec["mcqCount"] + spec["gapCount"]
    if len(questions) != expected_q_total:
        hard_fails.append(f"Expected {expected_q_total} questions, got {len(questions)}")

    qtype_counts: Counter = Counter()
    mcq_len_longest = 0
    mcq_total = 0
    seen_qids = set()

    for qi, q in enumerate(questions):
        qid = (q.get("questionId") or "").strip()
        if not qid or qid in seen_qids:
            hard_fails.append(f"Q{qi+1} missing or duplicate questionId: {qid!r}")
        seen_qids.add(qid)

        qtype = q.get("qType")
        qtype_counts[qtype] += 1
        prompt = (q.get("prompt") or "").strip()
        answer = str(q.get("answer") or "").strip()
        ev_idx = q.get("evidenceTurnIndex")
        ev_quote = (q.get("evidenceQuote") or "").strip()
        etag = (q.get("errorTag") or "").strip()

        if HINT_LEAK_RE.search(prompt):
            hard_fails.append(f"{qid}: L-HINT violation in prompt")
        if etag not in VALID_ERROR_TAGS:
            hard_fails.append(f"{qid}: invalid errorTag {etag!r}")
        if not (q.get("explanationZh") or "").strip():
            hard_fails.append(f"{qid}: missing explanationZh")
        if not (q.get("distractorNoteZh") or "").strip():
            hard_fails.append(f"{qid}: missing distractorNoteZh")

        if not isinstance(ev_idx, int) or ev_idx < 0 or ev_idx >= len(turn_texts):
            hard_fails.append(f"{qid}: evidenceTurnIndex {ev_idx!r} out of range (0..{len(turn_texts)-1})")
        else:
            if not ev_quote or len(ev_quote) < 10:
                hard_fails.append(f"{qid}: evidenceQuote too short")
            elif ev_quote.lower() not in turn_texts[ev_idx].lower():
                hard_fails.append(
                    f"{qid}: evidenceQuote not verbatim substring of Turn {ev_idx}: {ev_quote[:70]!r}"
                )

        tg = q.get("tutorGuide") or {}
        if not tg.get("stepByStep") or not tg.get("commonQuestions"):
            hard_fails.append(f"{qid}: tutorGuide must include non-empty stepByStep and commonQuestions")

        if qtype == "gap_completion":
            if "______" not in prompt and "____" not in prompt:
                hard_fails.append(f"{qid}: gap_completion prompt must contain blank '______'")
            if not re.fullmatch(r"[A-Za-z]{3,20}", answer):
                hard_fails.append(f"{qid}: gap answer {answer!r} must be ONE pure alphabetic English word (3-20 chars) for clean Whisper QC")
            elif isinstance(ev_idx, int) and 0 <= ev_idx < len(turn_texts):
                if not re.search(rf"(?<![A-Za-z]){re.escape(answer)}(?![A-Za-z])", turn_texts[ev_idx], re.IGNORECASE):
                    hard_fails.append(f"{qid}: gap answer {answer!r} not verbatim in Turn {ev_idx}")
                if not re.search(rf"(?<![A-Za-z]){re.escape(answer)}(?![A-Za-z])", ev_quote, re.IGNORECASE):
                    hard_fails.append(f"{qid}: gap answer {answer!r} not verbatim in evidenceQuote")
            filled = re.sub(r"_{3,}", answer, prompt, count=1)
            harper_texts.append(filled)
            harper_labels.append(f"{qid} filled gap")

        elif qtype == "mcq":
            mcq_total += 1
            opts = q.get("options") or []
            req_n = spec["mcqOptionsCount"]
            if len(opts) != req_n:
                hard_fails.append(f"{qid}: MCQ must have {req_n} options, got {len(opts)}")
            else:
                try:
                    cidx = int(answer)
                except ValueError:
                    cidx = -1
                if cidx < 0 or cidx >= req_n:
                    hard_fails.append(f"{qid}: MCQ answer must be index '0'..'{req_n-1}', got {answer!r}")
                else:
                    for oi, opt in enumerate(opts):
                        if PAREN_SELF_EXPLAIN_RE.search(opt):
                            hard_fails.append(f"{qid} opt {oi}: L-PAREN violation")
                    clen = len(opts[cidx].strip())
                    dlens = [len(opts[i].strip()) for i in range(req_n) if i != cidx]
                    med = statistics.median(dlens) if dlens else 1
                    if med > 0 and clen / med > 1.30:
                        hard_fails.append(f"{qid}: L-LEN2 ratio {clen}/{med:.1f} = {clen/med:.2f} > 1.30")
                    if clen > max(dlens):
                        mcq_len_longest += 1
                harper_texts.append(prompt)
                harper_labels.append(f"{qid} MCQ prompt")

    if qtype_counts["mcq"] != spec["mcqCount"]:
        hard_fails.append(f"Expected {spec['mcqCount']} mcq, got {qtype_counts['mcq']}")
    if qtype_counts["gap_completion"] != spec["gapCount"]:
        hard_fails.append(f"Expected {spec['gapCount']} gap_completion, got {qtype_counts['gap_completion']}")
    if mcq_total > 0 and mcq_len_longest > 1:
        hard_fails.append(f"L-LEN: {mcq_len_longest}/{mcq_total} MCQs have correct option uniquely longest (max 1)")

    if run_harper and not hard_fails:
        for err in run_harper_texts(harper_texts)[:8]:
            idx = err.get("index", -1)
            lbl = harper_labels[idx] if 0 <= idx < len(harper_labels) else f"text#{idx}"
            hard_fails.append(f"Harper en-GB [{lbl}] {err.get('kind')}: {err.get('span')!r} — {err.get('message')}")

    return ObjectiveResult(
        passed=len(hard_fails) == 0,
        errors=hard_fails,
        details={"wordCount": total_wc, "turns": len(script), "questions": len(questions), "warnings": warnings},
    )


def build_listening_author_prompt(spec: Dict[str, Any]) -> str:
    spk_desc = ", ".join(f"{s['id']}={s['role']} ({s['accent']})" for s in spec["speakers"])
    return (
        f"You are authoring 1 authentic IELTS Academic Listening passage for V8.2: `{spec['passageId']}` ({spec['part'].upper()}).\n"
        f"Title: {spec['title']} | TopicTag: {spec['topicTag']} | Speakers: {spk_desc}\n"
        f"Content Brief: {spec['brief']}\n\n"
        f"STRICT STRUCTURAL & AUDIO-SYNTHESIS REQUIREMENTS:\n"
        f"1. `script`: Array of >= {spec['minTurns']} turns (`turnId`: 't1', 't2'..., `speaker` MUST be from {[s['id'] for s in spec['speakers']]}).\n"
        f"   - Total word count across all turns MUST be strictly between {spec['minWords']} and {spec['maxWords']} words.\n"
        f"   - Natural spoken British English (`en-GB`: programme, centre, behaviour, metres, organise, analyse). ZERO Harper grammar/spelling errors.\n"
        f"   - PILOT LESSON #1: For Part 3 dialogues, write authentic spoken British university conversation (natural peer/tutor register, conversational hedging and turn transitions like 'actually', 'fair point', 'right, so...'), NEVER stiff written-essay sentences read aloud.\n"
        f"   - Audio-friendly prose for Kokoro TTS & Whisper QC: spell out simple numbers in words if needed, avoid rare proper nouns, acronyms, slashes, or weird punctuation.\n"
        f"2. `questions`: EXACTLY {spec['mcqCount'] + spec['gapCount']} questions (`questionId`: `{spec['passageId']}_q01`..`q05`), ordered chronologically along the script:\n"
        f"   - {spec['mcqCount']} `mcq` questions, each with EXACTLY {spec['mcqOptionsCount']} options, balanced length (len(correct)/median(distractors) <= 1.25, NOT uniquely longest), `answer` index strings in order: {[str(i) for i in spec['mcqIndices']]}.\n"
        f"   - {spec['gapCount']} `gap_completion` questions (`wordLimit`: 1, prompt contains '______'), where `answer` is ONE pure alphabetic English word (3-20 letters, NO hyphens/digits) appearing VERBATIM in `script[evidenceTurnIndex].text` AND in `evidenceQuote`.\n"
        f"3. EVERY question MUST include:\n"
        f"   - `evidenceTurnIndex`: 0-based integer index into `script`.\n"
        f"   - `evidenceQuote`: EXACT verbatim substring (10-24 words) copied character-for-character from `script[evidenceTurnIndex].text`.\n"
        f"   - `distractorNoteZh`: concise Chinese note pinpointing the distractor/trap in the audio.\n"
        f"   - `errorTag`: one of {sorted(VALID_ERROR_TAGS)}.\n"
        f"   - `explanationZh`: clear Chinese rationale.\n"
        f"   - `tutorGuide`: `{{\"plainAnalogy\": \"...\", \"stepByStep\": [2-3 short Chinese steps], \"commonQuestions\": [2 Chinese Q&A objects]}}`.\n"
        f"4. ZERO banned strings, ZERO parenthetical option explanations, ZERO `(Hint:` leaks.\n"
        + NO_TOOLS_GUARD
    )


def build_listening_reviewer_prompt(batch_items: List[ReviewItem], perspective: str) -> str:
    role_desc = {
        "examiner": (
            "IELTS Band 9 Listening Examiner: verify realistic Part 3 distractors/attitude shifts or Part 4 "
            "lecture signposts, unambiguous single answers, chronological question order, and verbatim gap answers."
        ),
        "native_editor": (
            "Native British Spoken-English Editor: verify natural en-GB spoken academic register (fits Kokoro TTS "
            "and sounds authentic when read aloud), zero Chinglish, zero grammar/spelling defects."
        ),
        "learner": (
            "Chinese B1->B2 Adult Learner: verify distractorNoteZh, explanationZh, and tutorGuide clearly unpack "
            "why distractors fail and how to catch the real signpost in real time."
        ),
    }.get(perspective, "Quality Reviewer")
    payload = [{"id": it.item_id, "passage": it.content} for it in batch_items]
    return (
        f"You are the `{perspective}` reviewer for V8.2 High-Risk IELTS Academic Listening Part 3/4.\n"
        f"Perspective focus: {role_desc}\n"
        "Reject ONLY for genuine answer ambiguity, wrong answer key, unnatural spoken English, or pedagogical defects, "
        "providing concrete `fix` instructions.\n\n"
        f"[PASSAGES TO REVIEW ({len(payload)})]\n{json.dumps(payload, ensure_ascii=False, indent=2)}\n"
        + NO_TOOLS_GUARD
    )


def write_final_academic_listening_pack(approved_map: Dict[str, Dict[str, Any]]) -> Dict[str, Any]:
    PACKS_V8_DIR.mkdir(parents=True, exist_ok=True)
    passages_out: List[Dict[str, Any]] = []
    for spec in PASSAGE_SPECS:
        pid = spec["passageId"]
        if pid not in approved_map:
            continue
        raw = dict(approved_map[pid])
        raw["passageId"] = pid
        raw["part"] = spec["part"]
        raw["topicTag"] = spec["topicTag"]
        raw["title"] = spec["title"]
        raw["subtitle"] = spec["subtitle"]
        raw["recommendedMinutes"] = spec["recommendedMinutes"]
        raw["speakers"] = spec["speakers"]
        raw["spriteLessonId"] = pid
        raw["spriteStageId"] = "v8"
        raw["audioType"] = "synthetic"
        raw["synthesisLabel"] = "合成语音（Kokoro）"
        raw["wordCount"] = sum(count_words(t.get("text", "")) for t in raw.get("script", []))
        raw["source"] = {
            "origin": "Self-authored V8.2 IELTS Academic Listening Part 3/4 curriculum (Kokoro-82M Apache-2.0 synthetic audio)",
            "license": "CC-BY-SA-4.0",
            "verifiedAt": "2026-12-27",
        }
        passages_out.append(raw)

    body = {
        "packId": "v8_academic_listening",
        "totalPassages": len(passages_out),
        "part3Count": sum(1 for p in passages_out if p["part"] == "part3"),
        "part4Count": sum(1 for p in passages_out if p["part"] == "part4"),
        "totalQuestions": sum(len(p.get("questions", [])) for p in passages_out),
        "synthesisLabel": "合成语音（Kokoro）",
        "passages": passages_out,
        "source": {
            "origin": "Self-authored V8.2 IELTS Academic Listening Part 3/4 curriculum + Kokoro-82M Apache-2.0 audio sprites",
            "license": "CC-BY-SA-4.0",
            "verifiedAt": "2026-12-27",
        },
    }
    h = hashlib.sha256(json.dumps(body, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:8]
    body["version"] = f"v8.2-{h}"
    out_path = PACKS_V8_DIR / "academic_listening.json"
    out_path.write_text(json.dumps(body, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {
        "pack": str(out_path),
        "version": body["version"],
        "totalPassages": body["totalPassages"],
        "part3Count": body["part3Count"],
        "part4Count": body["part4Count"],
        "totalQuestions": body["totalQuestions"],
    }


async def run_v82_listening_workflow(
    agent_fn: Any,
    parallel_fn: Any,
    log_fn: Any = None,
    phase_fn: Any = None,
    passage_ids: Optional[List[str]] = None,
    batch_name: str = "v82_listening_v1",
    run_stage_audit: bool = False,
    run_harper: bool = True,
) -> Tuple[Any, Any, Dict[str, Any]]:
    _log = log_fn or print
    _phase = phase_fn or (lambda name: _log(f"\n=== {name} ==="))
    cache = ReviewCache(DEFAULT_CACHE_PATH)

    existing_staging: Dict[str, Dict[str, Any]] = {}
    if BUILD_STAGING_PATH.exists():
        existing_staging = json.loads(BUILD_STAGING_PATH.read_text(encoding="utf-8"))

    target_specs = [
        s for s in PASSAGE_SPECS
        if passage_ids is None or s["passageId"] in passage_ids
    ]

    _phase(f"1. Authoring {len(target_specs)} Academic Listening Passages (reusing cached drafts)")
    to_author = [s for s in target_specs if s["passageId"] not in existing_staging]
    if to_author:
        authored_list = await parallel_fn(
            to_author,
            lambda s: agent_fn(
                build_listening_author_prompt(s),
                schema=SCHEMA_LISTENING_PASSAGE,
                role=f"Author {s['passageId']} ({s['part']})",
                model="inherit",
            ),
        )
        for s, draft in zip(to_author, authored_list):
            if isinstance(draft, dict):
                existing_staging[s["passageId"]] = draft
        BUILD_STAGING_PATH.write_text(
            json.dumps(existing_staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    review_items = [
        ReviewItem(
            item_id=s["passageId"],
            content=existing_staging[s["passageId"]],
            risk_level="high",
            category="v82_academic_listening",
            is_long_text=True,
            rubric_version="v2",
            context={"spec": s},
        )
        for s in target_specs
        if s["passageId"] in existing_staging
    ]

    budget = estimate_call_budget(
        review_items, cache=cache, include_simulation=False, include_audit=run_stage_audit
    )
    _log(
        f"[Listening Budget] total={budget.total_items}, cacheHits={budget.cache_hits}, "
        f"estCalls={budget.total_estimated_calls}"
    )

    def _objective_checker(item: ReviewItem) -> ObjectiveResult:
        return run_listening_objective_gate(
            item.context["spec"], item.content, run_harper=run_harper
        )

    async def _wf_reviewer(batch_items: List[ReviewItem], perspective: str, model: str, is_audit: bool) -> Any:
        tag = "audit_" if is_audit else ""
        return await agent_fn(
            build_listening_reviewer_prompt(batch_items, perspective),
            schema=SCHEMA_BATCH_REVIEWER,
            role=f"{tag}listen_{perspective}({len(batch_items)})",
            model=model,
        )

    async def _wf_rewriter(item: ReviewItem, feedback: List[str], round_idx: int) -> Any:
        spec = item.context["spec"]
        msg = (
            build_listening_author_prompt(spec)
            + f"\n[REWRITE ROUND {round_idx}/2 — FIX ONLY THESE ISSUES]\n"
            + "\n".join(f"- {f}" for f in feedback)
            + f"\n\n[PREVIOUS DRAFT]\n{json.dumps(item.content, ensure_ascii=False, indent=2)}"
        )
        res = await agent_fn(
            msg,
            schema=SCHEMA_LISTENING_PASSAGE,
            role=f"Rewrite {item.item_id} R{round_idx}",
            model="inherit",
        )
        return res if isinstance(res, dict) else item.content

    _phase("2. Execute High-Risk §9 v2 Pipeline (Harper en-GB + 3 Reviewers)")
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

    for o in outcomes:
        if o.passed:
            existing_staging[o.item_id] = o.final_content
    BUILD_STAGING_PATH.write_text(
        json.dumps(existing_staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    build_stats: Dict[str, Any] = {}
    if all(s["passageId"] in existing_staging for s in PASSAGE_SPECS):
        # Verify all 6 pass objective gate before writing final pack
        all_ok = all(
            run_listening_objective_gate(s, existing_staging[s["passageId"]], run_harper=run_harper).passed
            for s in PASSAGE_SPECS
        )
        if all_ok:
            build_stats = write_final_academic_listening_pack(existing_staging)
            _log(f"[Academic Listening Pack Written] {json.dumps(build_stats, ensure_ascii=False)}")

    return outcomes, report, build_stats


def main() -> int:
    ap = argparse.ArgumentParser(description="V8.2 Academic Listening Part 3/4 Quality CLI")
    ap.add_argument("--budget", action="store_true", help="Print pre-run call budget estimate (0 calls)")
    ap.add_argument("--pilot-only", action="store_true", help="Scope budget to the 2 mandatory pilot passages")
    ap.add_argument("--validate-pack", action="store_true", help="Run 0-Token objective + Harper en-GB check on staging/pack")
    args = ap.parse_args()

    if args.budget:
        specs = [s for s in PASSAGE_SPECS if (not args.pilot_only) or s["passageId"] in PILOT_PASSAGE_IDS]
        items = [
            ReviewItem(
                item_id=s["passageId"],
                content={"passageId": s["passageId"], "placeholder": True},
                risk_level="high",
                category="v82_academic_listening",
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
        print(json.dumps(budget.__dict__, ensure_ascii=False, indent=2))
        return 0

    if args.validate_pack:
        pack_path = PACKS_V8_DIR / "academic_listening.json"
        if not pack_path.exists():
            print(f"Missing {pack_path}", file=sys.stderr)
            return 1
        data = json.loads(pack_path.read_text(encoding="utf-8"))
        by_id = {p["passageId"]: p for p in data.get("passages", [])}
        ok = True
        for spec in PASSAGE_SPECS:
            pid = spec["passageId"]
            if pid not in by_id:
                print(f"[FAIL] missing {pid}")
                ok = False
                continue
            res = run_listening_objective_gate(spec, by_id[pid], run_harper=True)
            print(f"[{'PASS' if res.passed else 'FAIL'}] {pid} | {res.details} | errors={res.errors}")
            if not res.passed:
                ok = False
        return 0 if ok else 1

    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
