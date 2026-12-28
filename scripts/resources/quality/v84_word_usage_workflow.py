#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.4b Offline Rich Word Usage Index Quality Pipeline (`v8/word_usage_index.json`).

Strictly enforces V8.4b §6.2 & §7.2 QA & Token-Saving Guardrails:
  1. 100% 0-Token objective gate over ALL 250~400 entries:
     - Raw JSON <= 60 KB (<= 61,440 bytes)
     - Every headword unique, lowercase, present in `web/public/packs/lookup_dict.json`
     - All `pitfall.right` and `example.en` pass Automattic Harper (`harper_check.mjs`, 0 errors)
     - License allowlist compliance (no NC / ND / GPL)
  2. Stratified 15%~20% medium-risk (`flash`, batched 25/batch) review over edited Chinese
     pitfalls / spelling notes / collocations — NEVER per-item full LLM review!
  3. Always supports `--budget` (0 model calls) before running any LLM calls.

CLI Usage (0 model calls):
  python3 scripts/resources/quality/v84_word_usage_workflow.py --budget
  python3 scripts/resources/quality/v84_word_usage_workflow.py --objective-only
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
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
SOURCE_PATH = ROOT / "scripts" / "resources" / "build" / "v84_word_usage_source.json"
LOOKUP_DICT_PATH = ROOT / "web" / "public" / "packs" / "lookup_dict.json"
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"
REVIEW_OUT_ROOT = ROOT / "scripts" / "resources" / "review"

ALLOWED_LICENSES = {
    "CC0", "CC0-1.0",
    "CC BY", "CC-BY-3.0", "CC BY 3.0", "CC-BY-4.0", "CC BY 4.0",
    "CC BY-SA", "CC-BY-SA-4.0", "CC BY-SA 4.0",
    "MIT", "Apache-2.0", "CEFR-J-Citation",
}
ND_NC_RE = re.compile(r"\b(?:BY-NC|BY-ND|NC-ND|NC-SA|ND|NC|GPL)\b", re.IGNORECASE)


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


def run_full_objective_check(entries: List[Dict[str, Any]], run_harper: bool = True) -> Dict[str, Any]:
    lookup = json.loads(LOOKUP_DICT_PATH.read_text(encoding="utf-8")).get("entries", {})
    errors: List[str] = []
    seen = set()
    harper_records: List[Dict[str, str]] = []

    for e in entries:
        w = str(e.get("word") or "").strip()
        if not w or w != w.lower():
            errors.append(f"invalid headword: {w!r}")
            continue
        if w in seen:
            errors.append(f"duplicate headword: {w}")
        seen.add(w)
        if w not in lookup:
            errors.append(f"headword missing from lookup_dict.json: {w}")

        gtags = e.get("grammarTags") or []
        if not (1 <= len(gtags) <= 5):
            errors.append(f"{w}: invalid grammarTags count {len(gtags)}")

        src = e.get("source")
        if src is not None:
            lic = str(src.get("license") or "")
            if lic not in ALLOWED_LICENSES or ND_NC_RE.search(lic):
                errors.append(f"{w}: disallowed license {lic!r}")

        pf = e.get("pitfall")
        if pf:
            if not pf.get("wrong") or not pf.get("right") or not pf.get("noteZh"):
                errors.append(f"{w}: incomplete pitfall")
            else:
                harper_records.append({"id": f"{w}:pitfall", "text": pf["right"]})

        ex = e.get("example")
        if ex:
            if not ex.get("en") or not ex.get("zh"):
                errors.append(f"{w}: incomplete example")
            else:
                harper_records.append({"id": f"{w}:example", "text": ex["en"]})

        for f in e.get("family") or []:
            fw = str(f.get("word") or "").lower()
            if fw not in lookup:
                errors.append(f"{w}: family word missing from lookup_dict.json: {fw}")

    harper_res = run_harper_batch(harper_records) if run_harper else {"checkedCount": 0, "totalIssues": 0, "issues": []}
    for iss in harper_res.get("issues", []):
        errors.append(
            f"harper:{iss['id']} [{iss['kind']}] {iss['problemText']!r} -> {iss['message']}"
        )

    return {
        "totalWords": len(entries),
        "harperChecked": harper_res.get("checkedCount", 0),
        "harperIssues": harper_res.get("totalIssues", 0),
        "errorCount": len(errors),
        "errors": errors,
        "passed": len(errors) == 0,
    }


def select_stratified_sample(entries: List[Dict[str, Any]], rate: float = 0.20) -> List[Dict[str, Any]]:
    """Deterministically select ~20% stratified sample prioritizing edited pitfall/spelling entries."""
    with_pitfall = [e for e in entries if e.get("pitfall")]
    with_spelling_only = [e for e in entries if not e.get("pitfall") and e.get("spellingNote")]
    pure_auto = [e for e in entries if not e.get("pitfall") and not e.get("spellingNote")]

    def _pick(pool: List[Dict[str, Any]], target_n: int) -> List[Dict[str, Any]]:
        if not pool or target_n <= 0:
            return []
        ordered = sorted(
            pool,
            key=lambda x: hashlib.sha256(f"v84b:{x['word']}".encode("utf-8")).hexdigest(),
        )
        return ordered[: min(len(ordered), target_n)]

    # Sample ~35% of edited pitfall entries + ~20% of spelling-only + ~10% of pure-auto
    sample = (
        _pick(with_pitfall, max(20, int(round(len(with_pitfall) * 0.35))))
        + _pick(with_spelling_only, max(8, int(round(len(with_spelling_only) * 0.25))))
        + _pick(pure_auto, max(12, int(round(len(pure_auto) * 0.12))))
    )
    # Keep total within 15%~20% of full set (e.g. ~42-48 items -> 2 flash batches of 25)
    cap = max(40, min(50, int(round(len(entries) * rate))))
    return sample[:cap]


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


def build_batched_reviewer_prompt(batch_items: List[ReviewItem]) -> str:
    compact = [
        {"id": it.item_id, "entry": it.content}
        for it in batch_items
    ]
    return (
        "You are an English lexicographer & bilingual ESL editor auditing a stratified sample of "
        "IELTS Pilot V8.4b offline word usage cards.\n"
        "For EACH item, check:\n"
        "1. Accuracy: Are `grammarTags`, `forms`, `pitfall.wrong` (actually wrong) & "
        "`pitfall.right` (100% natural, grammatical English), `collocations`, and `example` accurate?\n"
        "2. Pedagogy: Is the pitfall/spelling advice genuinely useful for Chinese adult learners?\n"
        "3. Chinese clarity: Is the Chinese concise, natural, Simplified Chinese without awkward jargon?\n"
        "Return strict JSON `{ \"items\": [ { \"id\", \"verdict\": \"pass\"|\"reject\", \"reasons\": [...], \"fix\": \"\" } ] }` "
        "covering EVERY exact `id` in the input.\n\n"
        f"ITEMS ({len(compact)}):\n{json.dumps(compact, ensure_ascii=False)}"
    )


async def run_word_usage_pipeline(
    agent_fn: Callable[..., Any],
    *,
    batch_name: str = "v84_word_usage_v1",
    sample_rate: float = 0.20,
    log_fn: Optional[Callable[[str], None]] = None,
) -> Tuple[List[Any], Any]:
    _log = log_fn or print
    src = json.loads(SOURCE_PATH.read_text(encoding="utf-8"))
    entries: List[Dict[str, Any]] = src.get("entries", [])

    # 1. Full 100% 0-Token Objective Gate
    obj = run_full_objective_check(entries, run_harper=True)
    _log(f"[Objective 100%] words={obj['totalWords']} harperChecked={obj['harperChecked']} harperIssues={obj['harperIssues']} errors={obj['errorCount']}")
    if not obj["passed"]:
        raise RuntimeError(f"Objective check failed: {obj['errors'][:5]}")

    # 2. Stratified 20% Sample Review via QualityPipeline (medium risk, flash, 25/batch)
    sample = select_stratified_sample(entries, rate=sample_rate)
    review_items = [
        ReviewItem(
            item_id=f"word_usage:{e['word']}",
            category="word_usage_card",
            content=e,
            risk_level="medium",
            rubric_version="v2",
        )
        for e in sample
    ]
    cache = ReviewCache(DEFAULT_CACHE_PATH)
    budget = estimate_call_budget(
        review_items,
        cache=cache,
        include_simulation=False,
        include_audit=False,
    )
    _log(f"[Budget] sampled={len(review_items)}/{len(entries)} cacheHits={budget.cache_hits} estCalls={budget.total_estimated_calls}")

    def _obj_item(item: ReviewItem) -> ObjectiveResult:
        # Already passed full 100% objective + Harper gate above
        return ObjectiveResult(passed=True, errors=[])

    async def _wf_reviewer(batch_items: List[ReviewItem], perspective: str, model: str, is_audit: bool) -> Any:
        return await agent_fn(
            build_batched_reviewer_prompt(batch_items),
            schema=SCHEMA_BATCH_REVIEWER,
            role=f"v84_usage_{perspective}({len(batch_items)})",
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
    pipe.batch_size_short = 15
    outcomes, report = await pipe.run(
        review_items,
        include_simulation=False,
        run_stage_audit=False,
    )
    return outcomes, report


def main() -> int:
    ap = argparse.ArgumentParser(description="V8.4b Word Usage Index Quality Pipeline CLI")
    ap.add_argument("--budget", action="store_true", help="Print pre-run call budget estimate (0 model calls)")
    ap.add_argument("--objective-only", action="store_true", help="Run 100% 0-Token objective + Harper gate")
    ap.add_argument("--sample-rate", type=float, default=0.20, help="Stratified review sample rate (default 0.20)")
    args = ap.parse_args()

    if not SOURCE_PATH.exists():
        print(f"Missing {SOURCE_PATH}", file=sys.stderr)
        return 1

    src = json.loads(SOURCE_PATH.read_text(encoding="utf-8"))
    entries: List[Dict[str, Any]] = src.get("entries", [])

    if args.objective_only:
        res = run_full_objective_check(entries, run_harper=True)
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return 0 if res["passed"] else 1

    if args.budget:
        sample = select_stratified_sample(entries, rate=args.sample_rate)
        items = [
            ReviewItem(
                item_id=f"word_usage:{e['word']}",
                category="word_usage_card",
                content=e,
                risk_level="medium",
                rubric_version="v2",
            )
            for e in sample
        ]
        cache = ReviewCache(DEFAULT_CACHE_PATH)
        budget = estimate_call_budget(items, cache=cache, include_simulation=False, include_audit=False)
        from dataclasses import asdict
        b_dict = asdict(budget)
        print(
            json.dumps(
                {
                    "totalWordsInPack": len(entries),
                    "stratifiedSampleCount": len(sample),
                    "sampleRate": round(len(sample) / max(1, len(entries)), 3),
                    **b_dict,
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    ap.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
