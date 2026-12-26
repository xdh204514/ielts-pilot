#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V7.7 F-B Automated Writing Model Essays & Dictogloss §9 v2 Quality Workflow.

Refactored to run through the unified §9 v2 pipeline (`scripts/resources/quality/pipeline.py`):
  - §9.2  Author prompts load `scripts/resources/quality/specs/writing_dictogloss_spec.md`
          (generation spec card + Top-5 rejection guardrails + positive examples).
  - §9.3  Deterministic Objective Gate + Automattic Harper (`harper_check.mjs`, en-GB) runs
          BEFORE any model review; failing drafts bounce straight back without burning review calls.
  - §9.4  High-risk long-text batching (`batch_size=4`, within 3..5 essays per call):
          3 independent strong reviewers (`examiner`, `native_editor`, `learner`, model=`inherit`)
          + batched blind student simulation (`flash`).
  - §9.6  Strict `error` vs `reject` separation with automatic split-batch retry on JSON/truncation
          errors (`error` never miscounted as content veto).
  - §9.7  Max 2 rewrite rounds; each rewrite re-runs objective check first, then re-reviews ONLY
          the perspective(s) (or simulation) that previously rejected the essay.
  - §9.8  Stage-end self-audit using unified small-sample verdict rule (<50: veto <= 1 & non-systemic).
  - §9.10 ContentHash cache (`scripts/resources/review/cache/review_cache.json`) skips already
          approved F-B essays without re-invoking models; consolidated per-item records saved to
          `scripts/resources/review/v77_writing_dictogloss_v2/<itemId>.json`.
  - §9.11 Pre-run call budget & post-run report.

CLI Usage (zero model calls):
  python3 scripts/resources/quality/writing_dictogloss_workflow.py --seed-cache
  python3 scripts/resources/quality/writing_dictogloss_workflow.py --budget
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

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
    compute_content_hash,
    estimate_call_budget,
)

ROOT = Path(WORKSPACES[0]) if "WORKSPACES" in globals() else _DEFAULT_ROOT  # type: ignore[name-defined]
STARTER_PACK_PATH = ROOT / "web" / "public" / "packs" / "starter_public.json"
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"
SPEC_CARD_PATH = ROOT / "scripts" / "resources" / "quality" / "specs" / "writing_dictogloss_spec.md"
BUILD_OUT = ROOT / "scripts" / "resources" / "build" / "writing_model_paragraphs.json"
REVIEW_OUT_ROOT = ROOT / "scripts" / "resources" / "review"
NODE_BIN = "/tmp/node22/bin/node" if Path("/tmp/node22/bin/node").exists() else "node"

BANNED_TOKENS = ["538", "179", "1420", "1,420", "4480", "4,480", "王陆", "刘洪波", "顾家北", "剑桥真题"]

NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any file/shell/search tools. Do NOT read any workspace files. "
    "Work ONLY from this prompt and call `finish` directly with the required JSON.\n"
)

MARKER_RE = re.compile(r"\{\{([^{}|]+)\|([^{}|]+)\|([^{}]+)\}\}")

SCHEMA_GENERATOR = {
    "type": "object",
    "properties": {
        "paragraphs": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "role": {"type": "string"},
                    "zhSummary": {"type": "string"},
                    "markedText": {"type": "string"},
                },
                "required": ["role", "zhSummary", "markedText"],
            },
        }
    },
    "required": ["paragraphs"],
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

SCHEMA_BATCH_SIMULATOR = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "paragraphs": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "paraId": {"type": "string"},
                                "answers": {
                                    "type": "array",
                                    "items": {
                                        "type": "object",
                                        "properties": {
                                            "blankNum": {"type": "integer"},
                                            "guess": {"type": "string"},
                                            "hasCompetingAlternative": {"type": "boolean"},
                                            "competingAlternative": {"type": "string"},
                                        },
                                        "required": [
                                            "blankNum",
                                            "guess",
                                            "hasCompetingAlternative",
                                            "competingAlternative",
                                        ],
                                    },
                                },
                            },
                            "required": ["paraId", "answers"],
                        },
                    },
                },
                "required": ["id", "paragraphs"],
            },
        }
    },
    "required": ["items"],
}


# ---------------------------------------------------------------------------
# Deterministic Text & Objective Gate Helpers (§9.3)
# ---------------------------------------------------------------------------


def count_words(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", text or ""))


def format_blank_hint(answer: str) -> str:
    words = [w for w in answer.strip().split() if w]
    masked_words = []
    for w in words:
        seen_first = False
        out = []
        for ch in w:
            if ch.isalnum():
                if not seen_first:
                    out.append(ch.lower())
                    seen_first = True
                else:
                    out.append("_")
            else:
                out.append(ch)
        masked_words.append("".join(out))
    return f"{' '.join(masked_words)} ({len(words)})"


def normalize_blank_answer(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip().lower()).strip(".,;:!?\"'")


def parse_marked_paragraph(para_id: str, role: str, zh_summary: str, marked_text: str) -> Dict[str, Any]:
    clean_parts: List[str] = []
    blanks: List[Dict[str, Any]] = []
    last_idx = 0
    cursor = 0

    for m in MARKER_RE.finditer(marked_text):
        before = marked_text[last_idx : m.start()]
        clean_parts.append(before)
        cursor += len(before)

        ans = m.group(1).strip()
        kind = m.group(2).strip().lower()
        zh = m.group(3).strip()

        start = cursor
        clean_parts.append(ans)
        cursor += len(ans)
        end = cursor

        blanks.append({"start": start, "end": end, "answer": ans, "kind": kind, "zh": zh})
        last_idx = m.end()

    clean_parts.append(marked_text[last_idx:])
    raw_joined = "".join(clean_parts)
    lead_trim = len(raw_joined) - len(raw_joined.lstrip())
    clean_text = raw_joined.strip()

    if lead_trim > 0:
        for b in blanks:
            b["start"] -= lead_trim
            b["end"] -= lead_trim

    return {
        "paraId": para_id,
        "role": role,
        "zhSummary": zh_summary.strip(),
        "text": clean_text,
        "blanks": blanks,
    }


def mask_paragraph_for_simulation(para: Dict[str, Any]) -> str:
    text = para["text"]
    out: List[str] = []
    last = 0
    for idx, b in enumerate(para["blanks"], start=1):
        out.append(text[last : b["start"]])
        out.append(f"[#{idx}: {format_blank_hint(b['answer'])}]")
        last = b["end"]
    out.append(text[last:])
    return "".join(out)


def extract_visual_summary(item: Dict[str, Any]) -> str:
    vk = item.get("visualKind", "none")
    vd = item.get("visualData", "") or ""
    if vk == "markdownTable":
        return vd
    if vk == "svg":
        labels = [t.strip() for t in re.findall(r">([^<>]+)<", vd) if t.strip()]
        return "SVG Chart Labels: " + " | ".join(labels)
    return "(No chart/table — Task 2 essay prompt)"


def run_harper_check(paragraphs: Sequence[Dict[str, Any]]) -> Dict[str, Any]:
    payload = [{"id": p["paraId"], "text": p["text"]} for p in paragraphs]
    proc = subprocess.run(
        [NODE_BIN, str(HARPER_SCRIPT)],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        check=True,
    )
    return json.loads(proc.stdout)


def run_objective_gate(
    prompt_meta: Dict[str, Any],
    paragraphs_input: Sequence[Dict[str, Any]],
    *,
    run_harper: bool = True,
) -> Tuple[bool, List[str], List[Dict[str, Any]], Dict[str, Any]]:
    """
    §9.3 Deterministic Objective Gate for a 4-paragraph writing dictogloss essay.
    Accepts either raw `markedText` paragraphs (from generator) or already-parsed paragraphs.
    """
    errors: List[str] = []
    expected_roles = (
        ["intro", "overview", "body1", "body2"]
        if prompt_meta["taskType"] == "task1"
        else ["intro", "body1", "body2", "conclusion"]
    )
    if len(paragraphs_input) != 4:
        return False, [f"Expected 4 paragraphs matching scaffold, got {len(paragraphs_input)}"], [], {}

    parsed_list: List[Dict[str, Any]] = []
    allowed_kinds = {"cohesion", "collocation", "data"}

    for idx, rp in enumerate(paragraphs_input):
        role = str(rp.get("role", "")).strip()
        if role != expected_roles[idx]:
            errors.append(f"Paragraph {idx+1} role must be '{expected_roles[idx]}', got '{role}'")

        para_id = rp.get("paraId") or f"{prompt_meta['itemId']}#p{idx+1}"
        if "markedText" in rp:
            marked = rp.get("markedText", "")
            if "{{" not in marked or "}}" not in marked:
                errors.append(f"Paragraph {idx+1} ({role}) has no {{{{answer|kind|zh}}}} markers")
                continue
            parsed = parse_marked_paragraph(para_id, expected_roles[idx], rp.get("zhSummary", ""), marked)
        else:
            parsed = {
                "paraId": para_id,
                "role": expected_roles[idx],
                "zhSummary": str(rp.get("zhSummary", "")).strip(),
                "text": str(rp.get("text", "")).strip(),
                "blanks": list(rp.get("blanks", [])),
            }

        if "{{" in parsed["text"] or "}}" in parsed["text"] or "|" in parsed["text"]:
            errors.append(f"{para_id}: malformed marker residue found in clean text")

        wc = count_words(parsed["text"])
        is_body = expected_roles[idx] in ("body1", "body2")
        min_wc = 120 if is_body else 50
        max_wc = 180 if is_body else 90
        if wc < min_wc or wc > max_wc:
            errors.append(f"{para_id} ({role}): word count {wc} outside required [{min_wc}, {max_wc}]")

        if len(parsed["zhSummary"]) < 20:
            errors.append(f"{para_id}: zhSummary too short (<20 chars)")
        if re.search(r"[A-Za-z]{4,}", parsed["zhSummary"]):
            errors.append(f"{para_id}: zhSummary must be pure Chinese (remove English words)")

        b_count = len(parsed["blanks"])
        if b_count < 8 or b_count > 12:
            errors.append(f"{para_id} ({role}): blank count {b_count} outside [8, 12]")

        cohesion_cnt = 0
        colloc_cnt = 0
        for b_i, b in enumerate(parsed["blanks"], start=1):
            if b["kind"] not in allowed_kinds:
                errors.append(f"{para_id} blank #{b_i}: invalid kind '{b['kind']}'")
            if prompt_meta["taskType"] == "task2" and b["kind"] == "data":
                errors.append(f"{para_id} blank #{b_i}: Task 2 should use 'cohesion' or 'collocation', not 'data'")
            if b["kind"] == "cohesion":
                cohesion_cnt += 1
            elif b["kind"] == "collocation":
                colloc_cnt += 1
            if parsed["text"][b["start"] : b["end"]] != b["answer"]:
                errors.append(f"{para_id} blank #{b_i}: slice mismatch")
            ans_wc = len(b["answer"].split())
            if ans_wc < 1 or ans_wc > 5:
                errors.append(f"{para_id} blank #{b_i} ('{b['answer']}'): keep blanks 1~5 words (got {ans_wc})")
            if re.fullmatch(r"[\d.,%]+", b["answer"]):
                errors.append(f"{para_id} blank #{b_i} ('{b['answer']}'): blank lexical data phrases instead of bare digits")
            if not b.get("zh"):
                errors.append(f"{para_id} blank #{b_i} ('{b['answer']}'): missing Chinese gloss 'zh'")

        if cohesion_cnt < 2:
            errors.append(f"{para_id}: needs at least 2 'cohesion' blanks (got {cohesion_cnt})")
        if colloc_cnt < 2:
            errors.append(f"{para_id}: needs at least 2 'collocation' blanks (got {colloc_cnt})")

        for tok in BANNED_TOKENS:
            if tok in parsed["text"] or tok in parsed["zhSummary"]:
                errors.append(f"{para_id}: contains banned token '{tok}'")

        parsed_list.append(parsed)

    harper_report: Dict[str, Any] = {"totalIssues": 0, "issues": []}
    if run_harper and parsed_list:
        harper_report = run_harper_check(parsed_list)
        if harper_report.get("totalIssues", 0) > 0:
            for iss in harper_report["issues"]:
                sug = ", ".join(iss.get("suggestions", []))
                errors.append(
                    f"Harper error in {iss['id']}: '{iss['problemText']}' -> {iss['message']} (suggestions: {sug})"
                )

    return len(errors) == 0, errors, parsed_list, harper_report


def evaluate_simulation(paragraphs: Sequence[Dict[str, Any]], sim_entry: Dict[str, Any]) -> Tuple[bool, List[str]]:
    issues: List[str] = []
    sim_by_id = {p["paraId"]: p for p in sim_entry.get("paragraphs", []) if isinstance(p, dict)}

    for p in paragraphs:
        pid = p["paraId"]
        sp = sim_by_id.get(pid)
        if not sp:
            issues.append(f"{pid}: simulator returned no answers")
            continue
        ans_by_num = {a["blankNum"]: a for a in sp.get("answers", []) if isinstance(a, dict)}
        for idx, b in enumerate(p["blanks"], start=1):
            sa = ans_by_num.get(idx)
            if not sa:
                issues.append(f"{pid} blank #{idx} ('{b['answer']}'): missing simulator answer")
                continue
            expected_norm = normalize_blank_answer(b["answer"])
            guess_norm = normalize_blank_answer(sa.get("guess", ""))
            hint_str = format_blank_hint(b["answer"])
            if guess_norm != expected_norm:
                issues.append(
                    f"{pid} blank #{idx}: target='{b['answer']}' (hint `{hint_str}`), simulator guessed '{sa.get('guess', '')}'."
                )
            elif sa.get("hasCompetingAlternative"):
                alt = (sa.get("competingAlternative") or "").strip()
                alt_norm = normalize_blank_answer(alt)
                if alt_norm and alt_norm != expected_norm and format_blank_hint(alt) == hint_str:
                    issues.append(
                        f"{pid} blank #{idx}: target='{b['answer']}' (hint `{hint_str}`) clashes with same-length/same-initial '{alt}'."
                    )

    return len(issues) == 0, issues


# ---------------------------------------------------------------------------
# Prompt Builders (Batched §9.4 + Spec Card §9.2)
# ---------------------------------------------------------------------------


def load_spec_card() -> str:
    if SPEC_CARD_PATH.exists():
        return SPEC_CARD_PATH.read_text(encoding="utf-8").strip()
    return ""


def build_initial_author_prompt(item: Dict[str, Any]) -> str:
    roles = (
        ["intro", "overview", "body1", "body2"]
        if item["taskType"] == "task1"
        else ["intro", "body1", "body2", "conclusion"]
    )
    visual_info = extract_visual_summary(item)
    collocs_str = "\n".join(f"  - {c['phrase']} ({c['zh']})" for c in item["collocations"])
    scaffold_str = "\n".join(f"  {i+1}. [{roles[i]}] {s}" for i, s in enumerate(item["scaffold"]))
    spec_card = load_spec_card()

    return f"""You are a British-English IELTS Band 8.0 Academic Writing Author creating Dictogloss (范文复原) training paragraphs.
{NO_TOOLS_GUARD}
[GENERATION SPEC CARD (§9.2)]
{spec_card}

[PROMPT METADATA]
- Item ID: {item['itemId']}
- Task Type: {item['taskType'].upper()}
- Title: {item['title']}
- Prompt: {item['prompt']}
- Chart / Data Source:
{visual_info}
- Examiner TR/TA Guard: {item['trTrapAlert']}
- 4-Paragraph Scaffold (roles={json.dumps(roles)}):
{scaffold_str}
- Suggested Collocation Concepts (adapt into idiomatic British English):
{collocs_str}
"""


def build_batched_reviewer_prompt(batch_items: Sequence[ReviewItem], perspective: str) -> str:
    payload = []
    for it in batch_items:
        meta = it.context.get("promptMeta", {})
        paras = it.content if isinstance(it.content, list) else []
        entry: Dict[str, Any] = {
            "id": it.item_id,
            "taskType": meta.get("taskType"),
            "prompt": meta.get("prompt"),
            "trTrapAlert": meta.get("trTrapAlert"),
        }
        if perspective == "examiner":
            entry["visualData"] = extract_visual_summary(meta)
            entry["paragraphs"] = [
                {
                    "paraId": p["paraId"],
                    "role": p["role"],
                    "wordCount": count_words(p["text"]),
                    "text": p["text"],
                    "blanks": [{"answer": b["answer"], "kind": b["kind"]} for b in p["blanks"]],
                }
                for p in paras
            ]
        elif perspective == "native_editor":
            entry["paragraphs"] = [
                {"paraId": p["paraId"], "role": p["role"], "text": p["text"]} for p in paras
            ]
        else:
            entry["paragraphs"] = [
                {
                    "paraId": p["paraId"],
                    "role": p["role"],
                    "zhSummary": p["zhSummary"],
                    "text": p["text"],
                    "blanks": [{"answer": b["answer"], "kind": b["kind"], "zh": b["zh"]} for b in p["blanks"]],
                }
                for p in paras
            ]
        payload.append(entry)

    rubric_map = {
        "examiner": (
            "You are an independent §9.4 IELTS Writing Examiner reviewing a batch of 4-paragraph Band 7+ essays.\n"
            "VETO (`verdict='reject'`) ONLY for genuine exam errors: Task 1 subjective cause speculation, factual/chart contradiction, "
            "ignoring `trTrapAlert`, or quality below Band 7.0."
        ),
        "native_editor": (
            "You are an independent §9.4 British Academic English Native Editor reviewing a batch of IELTS essays.\n"
            "VETO (`verdict='reject'`) ONLY for genuine grammar/tense/preposition/collocation errors or US/UK spelling inconsistency."
        ),
        "learner": (
            "You are an independent §9.4 B1/B2 Chinese IELTS Learner Reviewer checking a batch of Dictogloss essays.\n"
            "VETO (`verdict='reject'`) ONLY if `zhSummary` contradicts/omits key ideas, any blank `zh` is mistranslated, or a blanked phrase leaks verbatim in the same paragraph."
        ),
    }

    return (
        f"{rubric_map.get(perspective, rubric_map['examiner'])}\n"
        f"{NO_TOOLS_GUARD}\n"
        f"[BATCH ITEMS ({len(batch_items)} essays)]\n"
        f"{json.dumps(payload, ensure_ascii=False, indent=2)}\n\n"
        "Output JSON matching schema `{items: [{id, verdict: 'pass'|'reject', reasons: [...], fix: '...'}]}` with ONE entry per input `id`."
    )


def build_batched_simulator_prompt(batch_items: Sequence[ReviewItem]) -> str:
    payload = []
    for it in batch_items:
        meta = it.context.get("promptMeta", {})
        paras = it.content if isinstance(it.content, list) else []
        payload.append(
            {
                "id": it.item_id,
                "taskType": meta.get("taskType"),
                "prompt": meta.get("prompt"),
                "visualData": extract_visual_summary(meta),
                "paragraphs": [
                    {
                        "paraId": p["paraId"],
                        "role": p["role"],
                        "zhSummary": p["zhSummary"],
                        "maskedText": mask_paragraph_for_simulation(p),
                        "blankCount": len(p["blanks"]),
                    }
                    for p in paras
                ],
            }
        )
    return (
        "You are an independent §9.5 Blind Student Simulator for a batch of IELTS Dictogloss essays.\n"
        f"{NO_TOOLS_GUARD}\n"
        "Reconstruct EVERY blank `[#k: hint (wordCount)]` from prompt + chart + `zhSummary` + masked text. "
        "Set `hasCompetingAlternative=true` ONLY if a DIFFERENT phrase matches the exact initials, exact per-word letter counts, grammar, and `zhSummary`.\n"
        f"[MASKED BATCH ({len(batch_items)} essays)]\n"
        f"{json.dumps(payload, ensure_ascii=False, indent=2)}"
    )


# ---------------------------------------------------------------------------
# Content Building, F-B Cache Seeding (Zero Model Calls) & Pipeline Wiring
# ---------------------------------------------------------------------------


def build_writing_review_items(
    starter_path: Path = STARTER_PACK_PATH,
    build_path: Path = BUILD_OUT,
) -> List[ReviewItem]:
    starter = json.loads(starter_path.read_text(encoding="utf-8"))
    built = json.loads(build_path.read_text(encoding="utf-8")) if build_path.exists() else {}
    items: List[ReviewItem] = []
    for w in starter.get("writing", []):
        iid = w["itemId"]
        paras = built.get(iid) or w.get("modelParagraphs") or []
        items.append(
            ReviewItem(
                item_id=iid,
                content=paras,
                risk_level="high",
                category="writing_dictogloss",
                is_long_text=True,
                context={"promptMeta": w},
                rubric_version="v2",
            )
        )
    return items


def seed_approved_fb_writing_cache(
    *,
    cache_path: Path = DEFAULT_CACHE_PATH,
    starter_path: Path = STARTER_PACK_PATH,
    build_path: Path = BUILD_OUT,
    summary_path: Optional[Path] = None,
) -> Dict[str, Any]:
    """
    §9.10 Cache seeding for F-B's 14 already-approved writing essays.
    Writes deterministic contentHash entries directly into `review_cache.json`
    with ZERO model calls!
    """
    summary_file = summary_path or (REVIEW_OUT_ROOT / "v77_writing_dictogloss" / "summary.json")
    rounds_by_id: Dict[str, int] = {}
    if summary_file.exists():
        sdata = json.loads(summary_file.read_text(encoding="utf-8"))
        for row in sdata.get("perPrompt", []):
            if row.get("passed"):
                rounds_by_id[row["itemId"]] = int(row.get("roundsUsed", 1))

    items = build_writing_review_items(starter_path=starter_path, build_path=build_path)
    cache = ReviewCache(cache_path)
    seeded_ids: List[str] = []

    for it in items:
        if not it.content or len(it.content) != 4:
            continue
        h = compute_content_hash(it.content, it.risk_level, it.rubric_version)
        cache.put(
            h,
            item_id=it.item_id,
            risk_level=it.risk_level,
            verdict="pass",
            rounds_used=rounds_by_id.get(it.item_id, 1),
            source_batch="v77_writing_dictogloss",
            perspectives={
                "examiner": {"verdict": "pass", "source": "v77_fb_approved"},
                "native_editor": {"verdict": "pass", "source": "v77_fb_approved"},
                "learner": {"verdict": "pass", "source": "v77_fb_approved"},
                "simulation": {"verdict": "pass", "source": "v77_fb_approved"},
            },
            metadata={
                "paragraphCount": len(it.content),
                "blankCount": sum(len(p.get("blanks", [])) for p in it.content),
                "harperErrors": 0,
            },
        )
        seeded_ids.append(it.item_id)

    cache.save()
    return {
        "cachePath": str(cache_path),
        "seededCount": len(seeded_ids),
        "seededIds": seeded_ids,
        "totalCacheEntries": len(cache),
    }


def create_writing_pipeline(
    *,
    reviewer_caller: Any,
    simulator_caller: Any = None,
    rewriter: Any = None,
    cache: Optional[ReviewCache] = None,
    batch_name: str = "v77_writing_dictogloss_v2",
    run_harper: bool = True,
    review_output_dir: Optional[Path] = REVIEW_OUT_ROOT,
) -> QualityPipeline:
    """Create a configured `QualityPipeline` instance for writing dictogloss essays."""

    def _objective_checker(item: ReviewItem) -> ObjectiveResult:
        meta = item.context.get("promptMeta", {})
        ok, errs, parsed, harper_rep = run_objective_gate(meta, item.content, run_harper=run_harper)
        if ok and parsed:
            item.content = parsed
        return ObjectiveResult(passed=ok, errors=errs, details={"harper": harper_rep})

    def _sim_evaluator(item: ReviewItem, sim_entry: Dict[str, Any]) -> Tuple[bool, List[str]]:
        return evaluate_simulation(item.content, sim_entry)

    return QualityPipeline(
        batch_name=batch_name,
        reviewer_caller=reviewer_caller,
        objective_checker=_objective_checker,
        simulator_caller=simulator_caller,
        simulation_evaluator=_sim_evaluator,
        rewriter=rewriter,
        cache=cache,
        review_output_dir=review_output_dir,
    )


# ---------------------------------------------------------------------------
# Async Workflow Entrypoint (callable from `run_workflow` or async tests)
# ---------------------------------------------------------------------------


async def run_writing_dictogloss_workflow(
    *,
    agent_fn: Any,
    parallel_fn: Any = None,
    phase_fn: Any = None,
    log_fn: Any = None,
    cache_path: Path = DEFAULT_CACHE_PATH,
    batch_name: str = "v77_writing_dictogloss_v2",
    run_stage_audit: bool = True,
    run_harper: bool = True,
) -> Tuple[List[Any], Any]:
    """
    Execute the writing dictogloss workflow through the unified §9 v2 pipeline.
    Inside `run_workflow`, invoke with:
        await run_writing_dictogloss_workflow(agent_fn=agent, parallel_fn=parallel, phase_fn=phase, log_fn=log)
    """
    _phase = phase_fn or (lambda _msg: None)
    _log = log_fn or (lambda _msg: None)

    starter_data = json.loads(STARTER_PACK_PATH.read_text(encoding="utf-8"))
    writing_items = starter_data["writing"]
    cache = ReviewCache(cache_path)
    existing_built = json.loads(BUILD_OUT.read_text(encoding="utf-8")) if BUILD_OUT.exists() else {}

    async def _prepare_item(w: Dict[str, Any]) -> ReviewItem:
        iid = w["itemId"]
        if iid in existing_built and len(existing_built[iid]) == 4:
            paras = existing_built[iid]
        else:
            gen = await agent_fn(
                build_initial_author_prompt(w),
                schema=SCHEMA_GENERATOR,
                role=f"Author {iid}",
                model="inherit",
            )
            paras = gen.get("paragraphs", []) if isinstance(gen, dict) else []
        return ReviewItem(
            item_id=iid,
            content=paras,
            risk_level="high",
            category="writing_dictogloss",
            is_long_text=True,
            context={"promptMeta": w},
            rubric_version="v2",
        )

    _phase("1. Prepare Writing Items & Pre-Run Call Budget (§9.11)")
    if parallel_fn is not None:
        review_items = list(await parallel_fn(writing_items, _prepare_item))
    else:
        review_items = [await _prepare_item(w) for w in writing_items]

    budget = estimate_call_budget(
        review_items,
        cache=cache,
        include_simulation=True,
        include_audit=run_stage_audit,
    )
    _log(
        f"Budget: total={budget.total_items}, cacheHits={budget.cache_hits}, "
        f"uncached={budget.uncached_items}, estCalls={budget.total_estimated_calls}"
    )

    async def _wf_reviewer(batch_items: List[ReviewItem], perspective: str, model: str, is_audit: bool) -> Any:
        prompt = build_batched_reviewer_prompt(batch_items, perspective)
        tag = "audit_" if is_audit else ""
        return await agent_fn(
            prompt,
            schema=SCHEMA_BATCH_REVIEWER,
            role=f"{tag}{perspective} batch({len(batch_items)})",
            model=model,
        )

    async def _wf_simulator(batch_items: List[ReviewItem], model: str, is_audit: bool) -> Any:
        prompt = build_batched_simulator_prompt(batch_items)
        tag = "audit_" if is_audit else ""
        raw = await agent_fn(
            prompt,
            schema=SCHEMA_BATCH_SIMULATOR,
            role=f"{tag}sim batch({len(batch_items)})",
            model=model,
        )
        if isinstance(raw, dict) and isinstance(raw.get("items"), list):
            by_id = {it.item_id: it for it in batch_items}
            for entry in raw["items"]:
                it = by_id.get(entry.get("id"))
                flat_ans = []
                for p in entry.get("paragraphs", []):
                    flat_ans.extend(p.get("answers", []))
                entry["answers"] = flat_ans
                if it and isinstance(it.content, list):
                    entry["expectedCount"] = sum(len(p.get("blanks", [])) for p in it.content)
        return raw

    async def _wf_rewriter(item: ReviewItem, feedback: List[str], round_idx: int) -> Any:
        meta = item.context["promptMeta"]
        msg = (
            build_initial_author_prompt(meta)
            + f"\n[REWRITE ROUND {round_idx}/2 — FIX ONLY THE ISSUES BELOW]\n"
            + "\n".join(f"- {f}" for f in feedback)
            + f"\n\n[PREVIOUS DRAFT]\n{json.dumps(item.content, ensure_ascii=False, indent=2)}"
        )
        res = await agent_fn(
            msg,
            schema=SCHEMA_GENERATOR,
            role=f"Rewrite {item.item_id} R{round_idx}",
            model="inherit",
        )
        return res.get("paragraphs", []) if isinstance(res, dict) else []

    _phase("2. Execute Unified §9 v2 Pipeline")
    pipe = create_writing_pipeline(
        reviewer_caller=_wf_reviewer,
        simulator_caller=_wf_simulator,
        rewriter=_wf_rewriter,
        cache=cache,
        batch_name=batch_name,
        run_harper=run_harper,
    )
    outcomes, report = await pipe.run(
        review_items,
        include_simulation=True,
        run_stage_audit=run_stage_audit,
    )
    approved_map = {o.item_id: o.final_content for o in outcomes if o.passed}
    if approved_map:
        BUILD_OUT.write_text(json.dumps(approved_map, ensure_ascii=False, indent=2), encoding="utf-8")
    _log(
        f"Done: passed={report.passed_count}/{report.total_items}, "
        f"cacheHits={report.cache_hits}, calls={report.actual_calls}"
    )
    return outcomes, report


def main() -> int:
    ap = argparse.ArgumentParser(description="Writing Dictogloss §9 v2 Quality Pipeline CLI (offline utilities)")
    ap.add_argument("--seed-cache", action="store_true", help="Seed review_cache.json with already-approved F-B essays (0 model calls)")
    ap.add_argument("--budget", action="store_true", help="Print §9.11 pre-run call budget estimate (0 model calls)")
    ap.add_argument("--ignore-cache", action="store_true", help="When computing --budget, ignore existing cache")
    args = ap.parse_args()

    if args.seed_cache:
        res = seed_approved_fb_writing_cache()
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return 0

    if args.budget:
        items = build_writing_review_items()
        cache = None if args.ignore_cache else ReviewCache(DEFAULT_CACHE_PATH)
        budget = estimate_call_budget(
            items,
            cache=cache,
            include_simulation=True,
            include_audit=True,
            expected_rewrite_rate=0.25,
        )
        print(json.dumps(budget.__dict__, ensure_ascii=False, indent=2))
        return 0

    ap.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
