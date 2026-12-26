#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.0 High-Transparency Root Families (45 families) §9 v2 Quality Workflow.

Strictly enforces V8 §8.1 4 QA Quota Guardrails & ADR-06:
  - Guardrail #1: Zero re-audit of V7 assets.
  - Guardrail #2: Root membership & morpheme formulas pass 0-Token Wiktionary
                  (CC BY-SA 4.0) + `affix_whitelist.json` objective gate first;
                  drills + consolidationRule route to `medium` tier (`flash`, 25/batch).
  - Guardrail #3: Supports `--budget` (0 model calls) to inspect estimated calls
                  BEFORE running any LLM review.
  - Guardrail #4: Splits output into lightweight `v8/root_lookup_index.json` (<= 30 KB raw)
                  and lazy `v8/roots_drills.json`.

CLI Usage (0 model calls):
  python3 scripts/resources/quality/v8_roots_workflow.py --budget
  python3 scripts/resources/quality/v8_roots_workflow.py --build-index-only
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
    estimate_call_budget,
)

ROOT = Path(WORKSPACES[0]) if "WORKSPACES" in globals() else _DEFAULT_ROOT  # type: ignore[name-defined]
WIKTIONARY_CACHE_PATH = ROOT / "scripts" / "resources" / "fetch" / "cache" / "wiktionary_etymologies_v8.json"
WHITELIST_PATH = ROOT / "scripts" / "resources" / "quality" / "affix_whitelist.json"
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"
SPEC_CARD_PATH = ROOT / "scripts" / "resources" / "quality" / "specs" / "v8_roots_spec.md"
BUILD_STAGING_PATH = ROOT / "scripts" / "resources" / "build" / "v8_roots_drills_staging.json"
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

SCHEMA_ROOT_AUTHOR = {
    "type": "object",
    "properties": {
        "families": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "rootId": {"type": "string"},
                    "drills": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "questionId": {"type": "string"},
                                "prompt": {"type": "string"},
                                "hint": {"type": "string"},
                                "options": {"type": "array", "items": {"type": "string"}},
                                "correctIndex": {"type": "integer"},
                                "explanation": {"type": "string"},
                            },
                            "required": ["questionId", "prompt", "hint", "options", "correctIndex", "explanation"],
                        },
                    },
                    "consolidationRule": {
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
                "required": ["rootId", "drills", "consolidationRule"],
            },
        }
    },
    "required": ["families"],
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


def load_whitelist() -> Tuple[set[str], set[str], set[str]]:
    wl = json.loads(WHITELIST_PATH.read_text(encoding="utf-8"))
    return (
        {r.lower() for r in wl["roots"]},
        {p.rstrip("-").lower() for p in wl["prefixes"]},
        {s.lstrip("-").lower() for s in wl["suffixes"]},
    )


def load_wiktionary_families() -> List[Dict[str, Any]]:
    if not WIKTIONARY_CACHE_PATH.exists():
        raise FileNotFoundError(
            f"Missing Wiktionary cache at {WIKTIONARY_CACHE_PATH}. "
            "Run `python3 scripts/resources/fetch/fetch_wiktionary_roots.py` first."
        )
    data = json.loads(WIKTIONARY_CACHE_PATH.read_text(encoding="utf-8"))
    return data["families"]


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
    out = json.loads(proc.stdout)
    return out.get("issues", [])


def check_mcq_hygiene(
    qid: str,
    prompt: str,
    options: List[str],
    correct_idx: int,
    hint: str = "",
) -> List[str]:
    errs: List[str] = []
    if len(options) != 3:
        errs.append(f"{qid}: expected exactly 3 options, got {len(options)}")
        return errs
    if not (0 <= correct_idx < len(options)):
        errs.append(f"{qid}: invalid correctIndex {correct_idx}")
        return errs
    if len({o.strip().lower() for o in options}) != len(options):
        errs.append(f"{qid}: duplicate options")
    if HINT_LEAK_RE.search(prompt) or HINT_LEAK_RE.search(hint):
        errs.append(f"{qid}: prompt/hint contains forbidden '(Hint:' or '找…原词'")

    blob = " ".join([prompt, hint, *options]).lower()
    for tok in BANNED_TOKENS:
        if tok.lower() in blob:
            errs.append(f"{qid}: banned token {tok!r}")

    for opt in options:
        if PAREN_SELF_EXPLAIN_RE.search(opt):
            errs.append(f"{qid}: parenthetical self-explanation in option {opt!r}")

    lens = [len(o.strip()) for o in options]
    c_len = lens[correct_idx]
    dist_lens = [lens[i] for i in range(len(options)) if i != correct_idx]
    med = statistics.median(dist_lens) if dist_lens else 1
    if med > 0 and (c_len / med) > 1.28:
        errs.append(f"{qid}: L-LEN2 ratio {c_len / med:.2f} > 1.28 (correct={c_len}, distractors={dist_lens})")

    return errs


def run_root_family_objective_gate(
    fam_base: Dict[str, Any],
    generated: Dict[str, Any],
    *,
    run_harper: bool = True,
) -> ObjectiveResult:
    """0-Token deterministic gate: Wiktionary + affix_whitelist + MCQ anti-cheat + Harper."""
    errs: List[str] = []
    wl_roots, wl_prefixes, wl_suffixes = load_whitelist()

    root_variants = [v.strip().lower() for v in re.split(r"[/,\s]+", fam_base["root"]) if v.strip()]
    if not any(v in wl_roots for v in root_variants):
        errs.append(f"Root {fam_base['root']} not in affix_whitelist.json")

    for mem in fam_base["members"]:
        formula = mem.get("formula", "")
        if "+" not in formula:
            errs.append(f"Member {mem['word']} missing '+' in formula: {formula!r}")
            continue
        parts = [p.strip().lower() for p in formula.split("+") if p.strip()]
        has_root = any(p.strip("-") in wl_roots or p.strip("-") in root_variants for p in parts)
        if not has_root:
            errs.append(f"Member {mem['word']} formula {formula!r} lacks whitelisted root")

    drills = generated.get("drills", [])
    if len(drills) != 2:
        errs.append(f"{fam_base['rootId']}: expected 2 drills, got {len(drills)}")
    harper_records: List[Dict[str, str]] = []

    for d_idx, d in enumerate(drills):
        qid = d.get("questionId") or f"root_{fam_base['rootId']}_d{d_idx + 1}"
        errs.extend(
            check_mcq_hygiene(
                qid,
                str(d.get("prompt", "")),
                list(d.get("options", [])),
                int(d.get("correctIndex", -1)),
                str(d.get("hint", "")),
            )
        )
        if not str(d.get("explanation", "")).strip():
            errs.append(f"{qid}: missing explanation")
        # Extract quoted English sentences inside prompt for Harper check
        for m_q in re.finditer(r"'([A-Z][^']{15,180}[.?!])'", str(d.get("prompt", ""))):
            harper_records.append({"id": qid, "text": m_q.group(1)})

    c_rule = generated.get("consolidationRule")
    if not isinstance(c_rule, dict):
        errs.append(f"{fam_base['rootId']}: missing consolidationRule")
    else:
        errs.extend(
            check_mcq_hygiene(
                f"rule_{fam_base['rootId']}",
                str(c_rule.get("question", "")),
                list(c_rule.get("options", [])),
                int(c_rule.get("correctIndex", -1)),
            )
        )
        if not str(c_rule.get("why", "")).strip():
            errs.append(f"rule_{fam_base['rootId']}: missing why")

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


def build_root_lookup_index(families: List[Dict[str, Any]]) -> Tuple[Dict[str, Any], int]:
    """
    Build normalized compact `v8/root_lookup_index.json` strictly <= 30 KB raw (ADR-06 / §8.2).
    Stores root metadata once in `families[rootId]` and maps every word -> `[rootId, formula]`,
    covering all ~490+ Wiktionary-verified members in ~21 KB raw!
    """
    fam_meta: Dict[str, Dict[str, Any]] = {}
    entries: Dict[str, List[str]] = {}

    for fam in families:
        rid = fam["rootId"]
        members = sorted(
            fam["members"],
            key=lambda m: (0 if m.get("inCoreVocab") else 1, len(m["word"]), m["word"]),
        )
        top_siblings = [m["word"] for m in members[:5]]
        fam_meta[rid] = {
            "root": fam["root"],
            "meaningZh": fam["coreMeaningZh"],
            "siblings": top_siblings,
        }
        for mem in members:
            w = mem["word"].lower()
            if w not in entries:
                entries[w] = [rid, mem["formula"]]

    base_payload = {
        "packId": "v8_root_lookup_index",
        "families": fam_meta,
        "entries": entries,
        "source": {
            "origin": "wiktionary",
            "license": "CC BY-SA 4.0",
            "url": "https://en.wiktionary.org/",
            "attribution": "Wiktionary contributors (via Kaikki.org), CC BY-SA 4.0",
            "notes": "Verified against English Wiktionary / Kaikki.org (CC BY-SA 4.0) + affix_whitelist.json",
        },
    }
    ver = f"8.0.0-{sha256_short(base_payload)}"
    full_pack = {**base_payload, "version": ver}
    raw_bytes = json.dumps(full_pack, ensure_ascii=False, separators=(",", ":")).encode("utf-8")

    assert len(raw_bytes) <= 30 * 1024, f"root_lookup_index.json exceeded 30 KB: {len(raw_bytes)} bytes"
    return full_pack, len(raw_bytes)


def build_author_batch_prompt(fam_batch: List[Dict[str, Any]], target_indices: Dict[str, Tuple[int, int, int]]) -> str:
    spec_text = SPEC_CARD_PATH.read_text(encoding="utf-8")
    compact_fams = []
    for fam in fam_batch:
        d1_idx, d2_idx, r_idx = target_indices[fam["rootId"]]
        compact_fams.append(
            {
                "rootId": fam["rootId"],
                "root": fam["root"],
                "originLang": fam["originLang"],
                "coreMeaningZh": fam["coreMeaningZh"],
                "overviewZh": fam["overviewZh"],
                "members": [
                    {"word": m["word"], "formula": m["formula"], "pos": m["pos"], "zh": m["zh"]}
                    for m in fam["members"][:10]
                ],
                "requiredCorrectIndices": {"drill1": d1_idx, "drill2": d2_idx, "consolidationRule": r_idx},
            }
        )
    return (
        "You are an expert IELTS vocabulary designer authoring V8.0 root-family breakdown drills.\n"
        "Follow EVERY rule in the spec card below.\n\n"
        f"[SPEC CARD]\n{spec_text}\n\n"
        "[TASK]\n"
        f"Generate `drills` (exactly 2 three-option MCQs) and `consolidationRule` (1 three-option rule card) "
        f"for EACH of the {len(compact_fams)} root families below.\n"
        "CRITICAL REQUIREMENTS:\n"
        "1. Strictly use each family's `requiredCorrectIndices` (`drill1`, `drill2`, `consolidationRule`) so static answer positions are 100% balanced across 0/1/2.\n"
        "2. All 3 options MUST have closely matched character lengths (correct option length / median distractor length <= 1.25; NEVER make the correct answer noticeably longer).\n"
        "3. ZERO parenthetical explanations inside options like `（表示向内）`.\n"
        "4. Every quoted English sentence in `prompt` MUST be natural British English with ZERO grammar/spelling errors (e.g., use single quotes `'...'`, Oxford comma, British spelling like `programme`/`organisation`/`realise`).\n"
        "5. `hint` MUST NOT leak the answer word or copy an option verbatim.\n"
        "6. Output JSON matching `SCHEMA_ROOT_AUTHOR` with `questionId` formatted as `root_<rootId>_d1` and `root_<rootId>_d2`, and `ruleIdx: 1`.\n\n"
        f"[FAMILIES]\n{json.dumps(compact_fams, ensure_ascii=False, indent=2)}\n"
        + NO_TOOLS_GUARD
    )


def build_batched_reviewer_prompt(batch_items: List[ReviewItem]) -> str:
    spec_text = SPEC_CARD_PATH.read_text(encoding="utf-8")
    payload = [{"id": it.item_id, "family": it.context["familyBase"]["root"], "content": it.content} for it in batch_items]
    return (
        "You are a combined IELTS Examiner + Native English Editor + Adult Learner reviewer (medium-risk batch review).\n"
        "Review each root family's 2 drills + 1 consolidationRule against the spec card.\n"
        "Check: (1) etymology/formula accuracy (no folk etymology), (2) natural British English sentences, "
        "(3) unambiguous single correct answer with plausible distractors, (4) plain-Chinese learner-friendly explanations, "
        "(5) zero spoiler hints or parenthetical option leaks.\n"
        "Return `verdict: 'pass'` unless there is a genuine accuracy, ambiguity, or language defect; if rejecting, give a concise actionable `fix`.\n\n"
        f"[SPEC CARD]\n{spec_text[:1800]}\n\n"
        f"[ITEMS TO REVIEW ({len(payload)})]\n{json.dumps(payload, ensure_ascii=False, indent=2)}\n"
        + NO_TOOLS_GUARD
    )


def assign_balanced_indices(families: List[Dict[str, Any]]) -> Dict[str, Tuple[int, int, int]]:
    out: Dict[str, Tuple[int, int, int]] = {}
    for idx, fam in enumerate(families):
        out[fam["rootId"]] = (idx % 3, (idx + 1) % 3, (idx + 2) % 3)
    return out


def write_final_root_packs(families_base: List[Dict[str, Any]], approved_map: Dict[str, Dict[str, Any]]) -> Dict[str, Any]:
    PACKS_V8_DIR.mkdir(parents=True, exist_ok=True)
    # 1. Write root_lookup_index.json (compact <= 30 KB)
    index_pack, index_bytes = build_root_lookup_index(families_base)
    index_path = PACKS_V8_DIR / "root_lookup_index.json"
    index_path.write_text(
        json.dumps(index_pack, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    # 2. Write roots_drills.json
    full_families = []
    total_members = 0
    for fam in families_base:
        rid = fam["rootId"]
        gen = approved_map[rid]
        members_clean = [
            {
                "word": m["word"],
                "formula": m["formula"],
                "pos": m["pos"],
                "zh": m["zh"],
                **({"exampleEn": m["exampleEn"]} if m.get("exampleEn") else {}),
            }
            for m in fam["members"][:10]
        ]
        total_members += len(members_clean)
        full_families.append(
            {
                "atomId": fam["atomId"],
                "rootId": rid,
                "root": fam["root"],
                "originLang": fam["originLang"],
                "coreMeaningZh": fam["coreMeaningZh"],
                "title": fam["title"],
                "overviewZh": fam["overviewZh"],
                "members": members_clean,
                "drills": gen["drills"],
                "consolidationRule": gen["consolidationRule"],
                "source": {
                    "origin": "wiktionary",
                    "license": "CC BY-SA 4.0",
                    "url": "https://en.wiktionary.org/",
                    "attribution": "Wiktionary contributors (via Kaikki.org), CC BY-SA 4.0",
                    "notes": f"{fam['etymonLabel']} (Kaikki.org Wiktionary CC BY-SA 4.0 + self-generated drills)",
                },
            }
        )

    drills_base = {
        "packId": "v8_roots_drills",
        "totalFamilies": len(full_families),
        "totalMembers": total_members,
        "families": full_families,
        "source": {
            "origin": "wiktionary",
            "license": "CC BY-SA 4.0",
            "url": "https://en.wiktionary.org/",
            "attribution": "Wiktionary contributors (via Kaikki.org), CC BY-SA 4.0",
            "notes": "Verified against English Wiktionary / Kaikki.org (CC BY-SA 4.0) + affix_whitelist.json",
        },
    }
    drills_ver = f"8.0.0-{sha256_short(drills_base)}"
    drills_pack = {**drills_base, "version": drills_ver}
    drills_path = PACKS_V8_DIR / "roots_drills.json"
    drills_path.write_text(json.dumps(drills_pack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    return {
        "rootLookupBytes": index_bytes,
        "rootLookupEntries": len(index_pack["entries"]),
        "rootLookupVersion": index_pack["version"],
        "rootsDrillsFamilies": len(full_families),
        "rootsDrillsMembers": total_members,
        "rootsDrillsVersion": drills_ver,
    }


async def run_v8_roots_workflow(
    *,
    agent_fn: Any,
    parallel_fn: Any = None,
    phase_fn: Any = None,
    log_fn: Any = None,
    cache_path: Path = DEFAULT_CACHE_PATH,
    batch_name: str = "v8_roots_v1",
    run_stage_audit: bool = True,
    run_harper: bool = True,
) -> Tuple[List[Any], Any, Dict[str, Any]]:
    _phase = phase_fn or (lambda _m: None)
    _log = log_fn or (lambda _m: None)

    families_base = load_wiktionary_families()
    fam_by_id = {f["rootId"]: f for f in families_base}
    target_indices = assign_balanced_indices(families_base)
    cache = ReviewCache(cache_path)

    existing_staging: Dict[str, Any] = {}
    if BUILD_STAGING_PATH.exists():
        existing_staging = json.loads(BUILD_STAGING_PATH.read_text(encoding="utf-8"))

    # Phase 1: Batch-author missing families (9 families per author call -> only 5 calls total!)
    _phase("1. Author 45 Root Family Drills (Batched)")
    missing_fams = [f for f in families_base if f["rootId"] not in existing_staging]
    if missing_fams:
        author_chunks = [missing_fams[i : i + 9] for i in range(0, len(missing_fams), 9)]

        async def _author_chunk(chunk: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
            res = await agent_fn(
                build_author_batch_prompt(chunk, target_indices),
                schema=SCHEMA_ROOT_AUTHOR,
                role=f"Author roots ({chunk[0]['rootId']}..{chunk[-1]['rootId']})",
                model="inherit",
            )
            return res.get("families", []) if isinstance(res, dict) else []

        if parallel_fn is not None:
            chunk_results = await parallel_fn(author_chunks, _author_chunk)
        else:
            chunk_results = [await _author_chunk(c) for c in author_chunks]

        for flist in chunk_results:
            for item in flist:
                rid = item.get("rootId")
                if rid in fam_by_id:
                    existing_staging[rid] = item
        BUILD_STAGING_PATH.parent.mkdir(parents=True, exist_ok=True)
        BUILD_STAGING_PATH.write_text(
            json.dumps(existing_staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    review_items = [
        ReviewItem(
            item_id=fam["rootId"],
            content=existing_staging.get(fam["rootId"], {}),
            risk_level="medium",
            category="v8_root_family",
            is_long_text=False,
            context={"familyBase": fam, "targetIndices": target_indices[fam["rootId"]]},
            rubric_version="v2",
        )
        for fam in families_base
    ]

    budget = estimate_call_budget(
        review_items,
        cache=cache,
        include_simulation=False,
        include_audit=run_stage_audit,
    )
    _log(
        f"[Roots Budget] total={budget.total_items}, cacheHits={budget.cache_hits}, "
        f"estCalls={budget.total_estimated_calls}"
    )

    def _objective_checker(item: ReviewItem) -> ObjectiveResult:
        return run_root_family_objective_gate(
            item.context["familyBase"], item.content, run_harper=run_harper
        )

    async def _wf_reviewer(batch_items: List[ReviewItem], perspective: str, model: str, is_audit: bool) -> Any:
        tag = "audit_" if is_audit else ""
        return await agent_fn(
            build_batched_reviewer_prompt(batch_items),
            schema=SCHEMA_BATCH_REVIEWER,
            role=f"{tag}roots_{perspective}({len(batch_items)})",
            model=model,
        )

    async def _wf_rewriter(item: ReviewItem, feedback: List[str], round_idx: int) -> Any:
        fam = item.context["familyBase"]
        msg = (
            build_author_batch_prompt([fam], target_indices)
            + f"\n[REWRITE ROUND {round_idx}/2 — FIX ONLY THESE ISSUES]\n"
            + "\n".join(f"- {f}" for f in feedback)
            + f"\n\n[PREVIOUS DRAFT]\n{json.dumps(item.content, ensure_ascii=False, indent=2)}"
        )
        res = await agent_fn(
            msg,
            schema=SCHEMA_ROOT_AUTHOR,
            role=f"Rewrite root {item.item_id} R{round_idx}",
            model="inherit",
        )
        fams = res.get("families", []) if isinstance(res, dict) else []
        return fams[0] if fams else item.content

    _phase("2. Execute Medium-Tier §9 v2 Pipeline (0-Token Objective Gate + Flash 25/batch)")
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
    for rid, content in approved_map.items():
        existing_staging[rid] = content
    BUILD_STAGING_PATH.write_text(
        json.dumps(existing_staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    build_stats: Dict[str, Any] = {}
    if len(approved_map) == len(families_base):
        build_stats = write_final_root_packs(families_base, approved_map)
        _log(f"[Roots Packs Written] {json.dumps(build_stats, ensure_ascii=False)}")
    else:
        _log(f"[Roots WARNING] Only {len(approved_map)}/{len(families_base)} passed; packs NOT finalized.")

    return outcomes, report, build_stats


def main() -> int:
    ap = argparse.ArgumentParser(description="V8.0 Roots Quality Pipeline CLI (offline utilities)")
    ap.add_argument("--budget", action="store_true", help="Print §9.11 pre-run call budget estimate (0 model calls)")
    ap.add_argument("--build-index-only", action="store_true", help="Test-build v8/root_lookup_index.json size (0 model calls)")
    args = ap.parse_args()

    families = load_wiktionary_families()

    if args.build_index_only:
        idx_pack, nbytes = build_root_lookup_index(families)
        print(
            json.dumps(
                {
                    "entries": len(idx_pack["entries"]),
                    "rawBytes": nbytes,
                    "rawKB": round(nbytes / 1024.0, 2),
                    "within30KB": nbytes <= 30 * 1024,
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    if args.budget:
        items = [
            ReviewItem(
                item_id=fam["rootId"],
                content={"rootId": fam["rootId"], "placeholder": True},
                risk_level="medium",
                category="v8_root_family",
                is_long_text=False,
                rubric_version="v2",
            )
            for fam in families
        ]
        cache = ReviewCache(DEFAULT_CACHE_PATH)
        budget = estimate_call_budget(
            items,
            cache=cache,
            include_simulation=False,
            include_audit=True,
            expected_rewrite_rate=0.10,
        )
        print(json.dumps(budget.__dict__, ensure_ascii=False, indent=2))
        return 0

    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
