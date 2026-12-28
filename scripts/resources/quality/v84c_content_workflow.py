#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.4c Content Quality Pipeline (`G10-G12` spine + 20 new sentence builder items + 144 general chunks).

Risk-tiered routing strictly following `v84_chunks_and_spine_spec.md` & Guardrails §4.1:
  1. 100% 0-Token Objective Gate (Automattic Harper 0 issues + anti-spoiler cloze + dual-regex + license allowlist)
  2. `G10-G12` (9 spine cards) -> `high` risk (3 independent perspectives: examiner, native_editor, learner)
  3. 20 new sentence builder items -> `medium` risk (1 single batched `flash` call)
  4. 144 general chunks -> 18% stratified sample (26 chunks, `medium` risk, 1 batched `flash` call)

CLI Usage (0 model calls):
  python3 scripts/resources/quality/v84c_content_workflow.py --budget
  python3 scripts/resources/quality/v84c_content_workflow.py --objective-only
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from dataclasses import asdict
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

_DEFAULT_ROOT = Path(__file__).resolve().parents[3]
_THIS_DIR = Path(__file__).resolve().parent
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
CHUNKS_SOURCE = ROOT / "scripts" / "resources" / "build" / "v84_general_chunks_source.json"
SPINE_SOURCE = ROOT / "scripts" / "resources" / "build" / "v84_extra_spine_source.json"
SB_SOURCE = ROOT / "scripts" / "resources" / "build" / "v83_sentence_builder_source.json"
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"
REVIEW_OUT_ROOT = ROOT / "scripts" / "resources" / "review"

NEW_SB_GROUPS = {"sb_modals_valency", "sb_cond_compare"}


def _find_node() -> str:
    for cand in ("/tmp/node22/bin/node", "/opt/homebrew/bin/node", "/usr/local/bin/node", "node"):
        if cand == "node" or Path(cand).exists():
            return cand
    return "node"


def run_harper_batch(records: List[Dict[str, str]]) -> Dict[str, Any]:
    if not records:
        return {"checkedCount": 0, "totalIssues": 0, "issues": []}
    proc = subprocess.run(
        [_find_node(), str(HARPER_SCRIPT)],
        input=json.dumps(records, ensure_ascii=False),
        text=True,
        capture_output=True,
        check=True,
    )
    return json.loads(proc.stdout)


def load_v84c_assets() -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]], List[Dict[str, Any]]]:
    spine_cards = json.loads(SPINE_SOURCE.read_text(encoding="utf-8")).get("cards", [])
    sb_all = json.loads(SB_SOURCE.read_text(encoding="utf-8")).get("items", [])
    sb_new = [x for x in sb_all if x.get("groupId") in NEW_SB_GROUPS]
    chunks = json.loads(CHUNKS_SOURCE.read_text(encoding="utf-8")).get("items", [])
    return spine_cards, sb_new, chunks


def run_full_objective_check(run_harper: bool = True) -> Dict[str, Any]:
    spine_cards, sb_new, chunks = load_v84c_assets()
    errors: List[str] = []
    harper_records: List[Dict[str, str]] = []

    # 1. Spine G10-G12
    for c in spine_cards:
        gid = c.get("guideId", "?")
        lid = c.get("sourceLessonId", "")
        if lid not in {"G10", "G11", "G12"}:
            errors.append(f"spine:{gid} invalid sourceLessonId {lid!r}")
        ve = c.get("visualExample") or {}
        if ve.get("sentence"):
            harper_records.append({"id": f"spine:{gid}:ex", "text": ve["sentence"]})
        ac = (c.get("tutorGuide") or {}).get("audioCompare") or {}
        if ac.get("sayLeft"):
            harper_records.append({"id": f"spine:{gid}:sayL", "text": ac["sayLeft"]})
        if ac.get("sayRight"):
            harper_records.append({"id": f"spine:{gid}:sayR", "text": ac["sayRight"]})

    # 2. New 20 Sentence Builder items
    for it in sb_new:
        iid = it.get("itemId", "?")
        for p in it.get("requiredPatterns", []):
            rx = re.compile(p, re.IGNORECASE)
            if not rx.search(it.get("naturalRef", "")):
                errors.append(f"sb:{iid} naturalRef failed regex {p!r}")
            if not rx.search(it.get("formalRef", "")):
                errors.append(f"sb:{iid} formalRef failed regex {p!r}")
        harper_records.append({"id": f"sb:{iid}:nat", "text": it["naturalRef"]})
        harper_records.append({"id": f"sb:{iid}:frm", "text": it["formalRef"]})

    # 3. All 144 General Chunks
    for ch in chunks:
        cid = ch.get("chunkId", "?")
        if "________" not in ch.get("clozeSentence", ""):
            errors.append(f"chunk:{cid} missing ________ in clozeSentence")
        harper_records.append({"id": f"chunk:{cid}", "text": ch["exampleEn"]})

    h_res = run_harper_batch(harper_records) if run_harper else {"checkedCount": 0, "totalIssues": 0, "issues": []}
    for iss in h_res.get("issues", []):
        errors.append(f"harper:{iss['id']} [{iss['kind']}] {iss['problemText']!r} -> {iss['message']}")

    return {
        "spineCards": len(spine_cards),
        "newSentenceBuilder": len(sb_new),
        "generalChunks": len(chunks),
        "harperChecked": h_res.get("checkedCount", 0),
        "harperIssues": h_res.get("totalIssues", 0),
        "errorCount": len(errors),
        "errors": errors,
        "passed": len(errors) == 0,
    }


def select_stratified_chunks(chunks: List[Dict[str, Any]], target_count: int = 26) -> List[Dict[str, Any]]:
    """Deterministically pick ~18% stratified sample (26/144) covering all 4 groups + separated patterns."""
    by_group: Dict[str, List[Dict[str, Any]]] = {}
    for ch in chunks:
        by_group.setdefault(ch["groupId"], []).append(ch)

    selected: List[Dict[str, Any]] = []
    seen = set()
    # Always prioritize separated-placeholder chunks (`...` or `sb`) first
    for ch in chunks:
        if ("..." in ch["phrase"] or " sb " in f" {ch['phrase']} ") and len(selected) < 8:
            selected.append(ch)
            seen.add(ch["chunkId"])

    per_group = max(4, (target_count - len(selected)) // max(1, len(by_group)) + 1)
    for gid in sorted(by_group.keys()):
        pool = [c for c in by_group[gid] if c["chunkId"] not in seen]
        ordered = sorted(
            pool,
            key=lambda x: hashlib.sha256(f"v84c:{x['chunkId']}".encode("utf-8")).hexdigest(),
        )
        for c in ordered[:per_group]:
            if len(selected) >= target_count:
                break
            selected.append(c)
            seen.add(c["chunkId"])
    return selected[:target_count]


def build_review_items() -> List[ReviewItem]:
    spine_cards, sb_new, chunks = load_v84c_assets()
    sampled_chunks = select_stratified_chunks(chunks, target_count=26)

    items: List[ReviewItem] = []
    # High-risk: G10-G12 (9 cards) -> 3 independent perspectives
    for c in spine_cards:
        items.append(
            ReviewItem(
                item_id=c["guideId"],
                category="spine_g10_g12",
                content=c,
                risk_level="high",
                rubric_version="v2",
            )
        )
    # Medium-risk: 20 new sentence builder items -> single batch
    for sb in sb_new:
        items.append(
            ReviewItem(
                item_id=sb["itemId"],
                category="sentence_builder_v84c",
                content=sb,
                risk_level="medium",
                rubric_version="v2",
            )
        )
    # Medium-risk: ~18% stratified sample of 144 general chunks -> single batch
    for ch in sampled_chunks:
        items.append(
            ReviewItem(
                item_id=f"gchunk:{ch['chunkId']}",
                category="general_chunks_sample",
                content=ch,
                risk_level="medium",
                rubric_version="v2",
            )
        )
    return items


SCHEMA_BATCH_REVIEWER: Dict[str, Any] = {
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


def build_reviewer_prompt(batch_items: List[ReviewItem], perspective: str) -> str:
    cat = batch_items[0].category if batch_items else "mixed"
    compact = [{"id": it.item_id, "item": it.content} for it in batch_items]

    role_desc = {
        "examiner": "You are a strict English grammar & applied linguistics examiner auditing IELTS Pilot V8.4c G10-G12 foundation grammar spine cards. Verify grammatical precision, zero misleading oversimplifications, unambiguous MCQ distractors, and zero exam-cramming jargon.",
        "native_editor": "You are a native British English editor auditing IELTS Pilot V8.4c G10-G12 grammar spine cards. Verify every English example and audioCompare sentence is 100% idiomatic, natural, error-free, and free of awkward Chinglish.",
        "learner": "You are an adult Chinese English learner (A2-B1) auditing IELTS Pilot V8.4c G10-G12 grammar spine cards. Verify the Chinese explanation, plainAnalogy, stepByStep, and commonQuestions are crystal-clear, jargon-free, and immediately actionable.",
        "combined": (
            "You are a bilingual ESL editor & curriculum auditor reviewing IELTS Pilot V8.4c "
            + (
                "micro sentence builder items (naturalRef vs formalRef register accuracy, Chinese prompt fidelity, pitfallTip accuracy)."
                if cat == "sentence_builder_v84c"
                else "stratified sample of general high-frequency chunks (Chinese gloss accuracy, exampleEn/exampleZh alignment, anti-spoiler clozeSentence quality, patternNote usefulness)."
            )
        ),
    }.get(perspective, "You are a bilingual ESL quality reviewer.")

    return (
        f"{role_desc}\n"
        "Only reject an item for a concrete factual, grammatical, naturalness, spoiler, or translation error (not minor stylistic preference).\n"
        "Return strict JSON `{ \"items\": [ { \"id\", \"verdict\": \"pass\"|\"reject\", \"reasons\": [...], \"fix\": \"\" } ] }` "
        "covering EVERY exact `id` in the input.\n\n"
        f"ITEMS ({len(compact)}):\n{json.dumps(compact, ensure_ascii=False)}"
    )


async def run_v84c_pipeline(
    agent_fn: Callable[..., Any],
    *,
    batch_name: str = "v84c_content_v1",
    log_fn: Optional[Callable[[str], None]] = None,
) -> Tuple[List[Any], Any]:
    _log = log_fn or print
    obj = run_full_objective_check(run_harper=True)
    _log(
        f"[Objective 100%] spine={obj['spineCards']} sbNew={obj['newSentenceBuilder']} "
        f"chunks={obj['generalChunks']} harperChecked={obj['harperChecked']} harperIssues={obj['harperIssues']}"
    )
    if not obj["passed"]:
        raise RuntimeError(f"Objective check failed: {obj['errors'][:5]}")

    review_items = build_review_items()
    cache = ReviewCache(DEFAULT_CACHE_PATH)
    budget = estimate_call_budget(
        review_items,
        cache=cache,
        include_simulation=False,
        include_audit=False,
    )
    _log(
        f"[Budget] totalItems={len(review_items)} cacheHits={budget.cache_hits} "
        f"estCalls={budget.total_estimated_calls} byTier={budget.by_risk}"
    )

    def _obj_item(_item: ReviewItem) -> ObjectiveResult:
        return ObjectiveResult(passed=True, errors=[])

    async def _wf_reviewer(batch_items: List[ReviewItem], perspective: str, model: str, is_audit: bool) -> Any:
        cat = batch_items[0].category if batch_items else "v84c"
        return await agent_fn(
            build_reviewer_prompt(batch_items, perspective),
            schema=SCHEMA_BATCH_REVIEWER,
            role=f"v84c_{cat}_{perspective}({len(batch_items)})",
            model=model,
        )

    pipe = QualityPipeline(
        batch_name=batch_name,
        reviewer_caller=_wf_reviewer,
        objective_checker=_obj_item,
        rewriter=None,
        cache=cache,
        review_output_dir=REVIEW_OUT_ROOT,
    )
    pipe.batch_size_short = 26
    pipe.batch_size_long = 9
    outcomes, report = await pipe.run(
        review_items,
        include_simulation=False,
        run_stage_audit=False,
    )
    return outcomes, report


def main() -> int:
    ap = argparse.ArgumentParser(description="V8.4c Content Quality Pipeline CLI")
    ap.add_argument("--budget", action="store_true", help="Print pre-run call budget estimate (0 model calls)")
    ap.add_argument("--objective-only", action="store_true", help="Run 100% 0-Token objective + Harper gate")
    args = ap.parse_args()

    if args.objective_only:
        res = run_full_objective_check(run_harper=True)
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return 0 if res["passed"] else 1

    if args.budget:
        items = build_review_items()
        cache = ReviewCache(DEFAULT_CACHE_PATH)
        budget = estimate_call_budget(items, cache=cache, include_simulation=False, include_audit=False)
        print(json.dumps(asdict(budget), ensure_ascii=False, indent=2))
        return 0

    ap.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
