#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Unified §9 v2 Automated Quality Review Pipeline (`scripts/resources/quality/pipeline.py`).

Implements `docs/v7/open_resources_integration_handoff.md` §9 (v2):
  - §9.1  Unified flow: Objective check -> Risk-tiered batched review -> Optional simulation
          -> Selective re-review rewrite loop (<= 2 rounds) -> Stage-end audit -> Report.
  - §9.3  Objective check runs 100% first with zero model calls; failures bounce before review.
  - §9.4  Risk-tiered routing + model selection + batching:
            low    -> 1 lightweight combined reviewer (`flash`), 20..30 items/batch (default 25)
            medium -> 1 lightweight combined reviewer (`flash`, covering examiner/editor/learner), 20..30 items/batch
            high   -> 3 independent strong reviewers (`inherit`: examiner, native_editor, learner),
                      3..5 items/batch for long texts (default 4) or 20..30 for short items.
  - §9.6  Strict `error` vs `reject` separation:
            schema mismatch / JSON fragment leakage / >50% empty answers / timeout or truncation
            triggers 1 automatic retry (splitting batch smaller); persistent failures become
            `verdict="error"` (excluded from pass/veto stats, never counted as reject).
            >20% error rate in a batch halts the pipeline so prompts/batching can be fixed first.
  - §9.7  Max 2 rewrite rounds; after each rewrite, re-run objective check first, then re-review
            ONLY the perspective(s) (or simulation) that previously rejected the item.
  - §9.8  In-batch sampling switch (after first 30 non-error items at >=90% first-pass -> 30%
            sampling while keeping 100% objective checks) and fallback to 100% full review on
            sample failure. Small-sample verdict rule (<50 items: veto <= 1 and non-systemic;
            >=50 items: veto_rate <= 5%). Stage-end self-audit (high risk <20 -> 100%, else
            clamp(ceil(10%), 5, 50)).
  - §9.10 ContentHash cache (`scripts/resources/review/cache/review_cache.json`) to skip unchanged
            approved items, plus consolidated per-item records under
            `scripts/resources/review/<batch>/<itemId>.json`.
  - §9.11 Pre-run call budget estimate and post-run usage / Top-5 rejection reasons report.
"""

from __future__ import annotations

import asyncio
import hashlib
import inspect
import json
import math
import random
import re
from collections import Counter, defaultdict
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Awaitable, Callable, Dict, Iterable, List, Literal, Optional, Sequence, Set, Tuple, TypeVar

try:
    from qlib import QUALITY_DIR, REVIEW_DIR, ROOT, dump_json, load_config, load_json
except ImportError:
    import sys

    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from qlib import QUALITY_DIR, REVIEW_DIR, ROOT, dump_json, load_config, load_json  # type: ignore

RiskLevel = Literal["low", "medium", "high"]
Verdict = Literal["pass", "reject", "error"]
T = TypeVar("T")

DEFAULT_CACHE_PATH = REVIEW_DIR / "cache" / "review_cache.json"

JSON_FRAGMENT_PATTERNS = [
    re.compile(r"\bparaId\s*:", re.IGNORECASE),
    re.compile(r"\bhasCompetingAlternative\s*:", re.IGNORECASE),
    re.compile(r"\bcompetingAlternative\s*:", re.IGNORECASE),
    re.compile(r"\bblankNum\s*:", re.IGNORECASE),
    re.compile(r",\s*guess\s*:", re.IGNORECASE),
    re.compile(r"\}\s*,\s*\{"),
    re.compile(r"\}\s*\]\s*,\s*"),
]


# ---------------------------------------------------------------------------
# Data Models
# ---------------------------------------------------------------------------


@dataclass
class ReviewItem:
    item_id: str
    content: Any
    risk_level: RiskLevel
    category: str = "default"
    is_long_text: bool = False
    context: Dict[str, Any] = field(default_factory=dict)
    metadata: Dict[str, Any] = field(default_factory=dict)
    rubric_version: str = "v2"


@dataclass
class ObjectiveResult:
    passed: bool
    errors: List[str] = field(default_factory=list)
    details: Dict[str, Any] = field(default_factory=dict)


@dataclass
class PerspectiveOutcome:
    perspective: str
    verdict: Verdict
    reasons: List[str] = field(default_factory=list)
    fix: str = ""
    model: str = ""
    tokens: int = 0
    raw: Optional[Dict[str, Any]] = None
    error_detail: Optional[str] = None


@dataclass
class RoundRecord:
    round_index: int
    objective_passed: bool
    objective_errors: List[str] = field(default_factory=list)
    perspectives: Dict[str, Dict[str, Any]] = field(default_factory=dict)
    simulation: Optional[Dict[str, Any]] = None


@dataclass
class ItemOutcome:
    item_id: str
    content_hash: str
    risk_level: RiskLevel
    category: str
    verdict: Verdict
    passed: bool
    rounds_used: int
    first_pass: bool
    cache_hit: bool
    review_mode: str  # "cache" | "full" | "sampled" | "sampled_out_objective_only" | "objective_only"
    objective_passed: bool
    objective_errors: List[str] = field(default_factory=list)
    rounds: List[Dict[str, Any]] = field(default_factory=list)
    final_content: Any = None
    error_details: List[str] = field(default_factory=list)
    rejected_reasons: List[str] = field(default_factory=list)


@dataclass
class SampleVerdict:
    sampled_count: int
    non_error_count: int
    veto_count: int
    error_count: int
    veto_rate: float
    is_systemic: bool
    passed: bool
    action: str  # "pass" | "rewrite_single_item" | "full_rereview"
    reasons: List[str] = field(default_factory=list)


@dataclass
class BudgetEstimate:
    total_items: int
    cache_hits: int
    uncached_items: int
    by_risk: Dict[str, Dict[str, Any]]
    estimated_review_calls: int
    estimated_simulation_calls: int
    estimated_rewrite_calls: int
    estimated_audit_calls: int
    total_estimated_calls: int


@dataclass
class PipelineReport:
    batch_name: str
    budget: Dict[str, Any]
    total_items: int
    passed_count: int
    rejected_count: int
    error_count: int
    cache_hits: int
    objective_rejected_first_round: int
    actual_calls: Dict[str, int]
    calls_by_model: Dict[str, int]
    estimated_tokens: int
    first_pass_rate_by_risk: Dict[str, Optional[float]]
    overall_first_pass_rate: Optional[float]
    spec_card_update_required: bool
    error_rate: float
    error_reasons: List[str]
    halted_high_error_rate: bool
    sampling_stats: Dict[str, Any]
    audit_verdict: Optional[Dict[str, Any]]
    top_rejection_reasons: List[Dict[str, Any]]


# ---------------------------------------------------------------------------
# Pure Helpers (Config, Hashing, Routing, Batching, Error Detection, Verdict)
# ---------------------------------------------------------------------------


def _default_cfg(cfg: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    if cfg is not None:
        return cfg
    try:
        return load_config()
    except Exception:
        return {
            "version": 2,
            "thresholds": {
                "max_rewrite_rounds": 2,
                "max_error_retries": 1,
                "error_rate_halt_max": 0.20,
                "in_batch_warmup_count": 30,
                "in_batch_sampling_trigger_pass_rate": 0.90,
                "in_batch_sampling_rate": 0.30,
                "small_sample_cutoff": 50,
                "small_sample_max_vetoes": 1,
                "stage_audit_sample_rate": 0.10,
                "stage_audit_min_samples": 5,
                "stage_audit_max_samples": 50,
                "stage_audit_high_risk_full_cutoff": 20,
                "stage_audit_small_high_risk_rate": 0.20,
                "stage_audit_small_high_risk_min_samples": 3,
                "stage_audit_max_veto_rate": 0.05,
                "spec_update_first_pass_rate_min": 0.70,
            },
            "pipeline_v2": {
                "models_by_risk": {
                    "low": "flash",
                    "medium": "flash",
                    "high": "inherit",
                    "simulation": "flash",
                    "author": "inherit",
                },
                "perspectives_by_risk": {
                    "low": ["combined"],
                    "medium": ["combined"],
                    "high": ["examiner", "native_editor", "learner"],
                },
                "batch_size_short": 25,
                "batch_size_long": 4,
            },
        }


def compute_content_hash(content: Any, risk_level: RiskLevel = "medium", rubric_version: str = "v2") -> str:
    """Deterministic SHA-256 hash of canonicalized item content + risk tier + rubric version."""
    canonical = json.dumps(
        {"content": content, "riskLevel": risk_level, "rubricVersion": rubric_version},
        ensure_ascii=False,
        sort_keys=True,
        separators=(",", ":"),
    )
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def get_model_for_risk(risk_level: str, cfg: Optional[Dict[str, Any]] = None) -> str:
    c = _default_cfg(cfg)
    models = c.get("pipeline_v2", {}).get("models_by_risk", {})
    if risk_level in models:
        return str(models[risk_level])
    if risk_level == "high":
        return "inherit"
    return "flash"


def get_perspectives_for_risk(risk_level: RiskLevel, cfg: Optional[Dict[str, Any]] = None) -> List[str]:
    c = _default_cfg(cfg)
    pmap = c.get("pipeline_v2", {}).get("perspectives_by_risk", {})
    if risk_level in pmap:
        return list(pmap[risk_level])
    if risk_level == "high":
        return ["examiner", "native_editor", "learner"]
    return ["combined"]


def get_batch_size(is_long_text: bool, cfg: Optional[Dict[str, Any]] = None) -> int:
    c = _default_cfg(cfg)
    pv2 = c.get("pipeline_v2", {})
    if is_long_text:
        bs = int(pv2.get("batch_size_long", 4))
        return max(3, min(5, bs))
    bs = int(pv2.get("batch_size_short", 25))
    return max(20, min(30, bs))


def split_into_batches(items: Sequence[T], batch_size: int) -> List[List[T]]:
    if batch_size <= 0:
        raise ValueError("batch_size must be positive")
    return [list(items[i : i + batch_size]) for i in range(0, len(items), batch_size)]


def _contains_json_fragment(text: str) -> bool:
    if not text:
        return False
    for pat in JSON_FRAGMENT_PATTERNS:
        if pat.search(text):
            return True
    if text.count("}") >= 1 and (":" in text or "{" in text or "]" in text):
        return True
    return False


def _estimate_tokens(obj: Any) -> int:
    try:
        s = obj if isinstance(obj, str) else json.dumps(obj, ensure_ascii=False)
    except Exception:
        s = str(obj)
    return max(1, len(s) // 4)


def detect_tool_error(
    raw_output: Any,
    expected_ids: Sequence[str],
    mode: Literal["review", "simulation"] = "review",
) -> Tuple[bool, List[str]]:
    """
    §9.6 Tool Error vs Content Reject classifier.
    Returns (is_error, error_reasons).

    Flags `error` (NOT content `reject`) when:
      1. Output is None / exception / non-dict / unparseable JSON / missing required schema.
      2. Explicit `truncated` or `timeout` marker is present.
      3. Any answer / reason / fix field contains leaked JSON fragments (`}`, `paraId:`, etc.).
      4. More than 50% of expected items (or simulation answers) are empty/missing.
    """
    reasons: List[str] = []

    if raw_output is None:
        return True, ["empty_or_null_output"]

    if isinstance(raw_output, Exception):
        return True, [f"caller_exception:{type(raw_output).__name__}:{raw_output}"]

    parsed = raw_output
    if isinstance(raw_output, str):
        txt = raw_output.strip()
        if not txt:
            return True, ["empty_string_output"]
        try:
            parsed = json.loads(txt)
        except Exception as exc:
            return True, [f"invalid_json_output:{exc}"]

    if not isinstance(parsed, dict):
        return True, [f"schema_root_not_object:{type(parsed).__name__}"]

    if parsed.get("truncated") or parsed.get("timeout"):
        return True, ["truncated_or_timeout_output"]

    exp_set = list(expected_ids)
    if mode == "review":
        entries = parsed.get("items")
        if not isinstance(entries, list):
            return True, ["schema_missing_items_array"]
        by_id: Dict[str, Dict[str, Any]] = {}
        for e in entries:
            if not isinstance(e, dict):
                return True, ["schema_item_not_object"]
            eid = e.get("id")
            verdict = e.get("verdict")
            if not isinstance(eid, str) or verdict not in ("pass", "reject"):
                return True, [f"schema_invalid_item_fields:{eid}:{verdict}"]
            if "reasons" in e and not isinstance(e["reasons"], list):
                return True, [f"schema_reasons_not_list:{eid}"]
            for r in e.get("reasons") or []:
                if isinstance(r, str) and _contains_json_fragment(r):
                    return True, [f"json_fragment_in_reasons:{eid}"]
            if isinstance(e.get("fix"), str) and _contains_json_fragment(e["fix"]):
                return True, [f"json_fragment_in_fix:{eid}"]
            by_id[eid] = e

        if exp_set:
            missing_or_empty = sum(1 for eid in exp_set if eid not in by_id)
            if missing_or_empty > len(exp_set) / 2:
                return True, [f"more_than_half_items_missing:{missing_or_empty}/{len(exp_set)}"]
            if missing_or_empty > 0:
                reasons.append(f"partial_missing_items:{missing_or_empty}/{len(exp_set)}")
                return True, reasons

        return False, []

    # Simulation mode: expects {"items": [{"id": ..., "answers": [...]}]} or {"paragraphs": [...]}
    entries = parsed.get("items")
    if entries is None and isinstance(parsed.get("paragraphs"), list):
        entries = [
            {"id": p.get("paraId"), "answers": p.get("answers", []), "expectedCount": p.get("expectedCount")}
            for p in parsed["paragraphs"]
            if isinstance(p, dict)
        ]

    if not isinstance(entries, list):
        return True, ["schema_missing_simulation_items"]

    by_id = {}
    total_slots = 0
    empty_slots = 0
    for e in entries:
        if not isinstance(e, dict) or not isinstance(e.get("id"), str):
            return True, ["schema_invalid_simulation_entry"]
        answers = e.get("answers")
        if not isinstance(answers, list):
            return True, [f"schema_simulation_answers_not_list:{e.get('id')}"]
        by_id[e["id"]] = e
        expected_n = e.get("expectedCount")
        slot_count = max(len(answers), int(expected_n)) if isinstance(expected_n, int) else len(answers)
        if slot_count == 0:
            total_slots += 1
            empty_slots += 1
            continue
        total_slots += slot_count
        if isinstance(expected_n, int) and len(answers) < expected_n:
            empty_slots += expected_n - len(answers)
        for ans in answers:
            if isinstance(ans, dict):
                val = str(ans.get("guess") or ans.get("answer") or "").strip()
                alt = str(ans.get("competingAlternative") or "").strip()
            else:
                val = str(ans or "").strip()
                alt = ""
            if not val:
                empty_slots += 1
            if _contains_json_fragment(val) or _contains_json_fragment(alt):
                return True, [f"json_fragment_in_simulation_answer:{e['id']}"]

    if exp_set:
        missing_ids = sum(1 for eid in exp_set if eid not in by_id)
        if missing_ids > len(exp_set) / 2:
            return True, [f"more_than_half_sim_items_missing:{missing_ids}/{len(exp_set)}"]
        if missing_ids > 0:
            return True, [f"missing_sim_items:{missing_ids}/{len(exp_set)}"]

    if total_slots > 0 and empty_slots > total_slots / 2:
        return True, [f"more_than_half_answers_empty:{empty_slots}/{total_slots}"]

    return False, []


def _extract_reason_tag(reason: str) -> str:
    txt = (reason or "").strip().lower()
    if not txt:
        return "unspecified"
    m = re.match(r"^\[([^\]]+)\]\s*(.*)$", txt)
    if m:
        prefix = m.group(1).strip()
        body = m.group(2).strip()
    else:
        prefix = ""
        body = txt
    # Strip item-specific ids like starter:write:0001#p2 or blank #3 for clustering
    body = re.sub(r"starter:[a-z]+:\d+(?:#p\d+)?", "", body)
    body = re.sub(r"blank\s*#\d+", "blank", body)
    body = re.sub(r"\s+", " ", body).strip(" :;-")
    short = body[:80] if body else prefix or "unspecified"
    return f"{prefix}: {short}" if prefix else short


def detect_systemic_issue(
    vetoed_outcomes: Sequence[Any],
    systemic_detector: Optional[Callable[[Sequence[Any]], bool]] = None,
) -> bool:
    """
    §9.8 Systemic issue detector:
    - If a custom detector callback is provided, defer to it.
    - Otherwise, check explicit `systemic` tag/keyword or repeated normalized reason clusters.
    """
    if not vetoed_outcomes:
        return False
    if systemic_detector is not None:
        return bool(systemic_detector(vetoed_outcomes))

    reason_tags: List[str] = []
    for o in vetoed_outcomes:
        if isinstance(o, dict):
            if o.get("systemic") is True:
                return True
            reasons = o.get("reasons") or o.get("rejected_reasons") or []
        else:
            if getattr(o, "metadata", {}).get("systemic") is True:
                return True
            reasons = getattr(o, "rejected_reasons", None) or getattr(o, "reasons", []) or []
        for r in reasons:
            low = str(r).lower()
            if "systemic:" in low or "[systemic]" in low or "系统性" in low:
                return True
            reason_tags.append(_extract_reason_tag(str(r)))

    if len(vetoed_outcomes) >= 2:
        counts = Counter(reason_tags)
        if any(cnt >= 2 for cnt in counts.values()):
            return True
    return False


def evaluate_sample_verdict(
    outcomes: Sequence[Any],
    systemic_detector: Optional[Callable[[Sequence[Any]], bool]] = None,
    small_sample_cutoff: int = 50,
    small_sample_max_vetoes: int = 1,
    large_sample_max_veto_rate: float = 0.05,
) -> SampleVerdict:
    """
    §9.8 Unified sample verdict rule (used for BOTH in-batch sampling and stage-end self-audit).
    Excludes `error` from denominator and numerator.
      - n < 50: pass iff veto_count <= 1 AND NOT systemic;
                fail if veto_count >= 2 OR systemic -> action="full_rereview".
                if pass with veto_count == 1 -> action="rewrite_single_item".
      - n >= 50: pass iff veto_rate <= 5%; fail -> action="full_rereview".
    """
    def _verdict_of(x: Any) -> str:
        return x["verdict"] if isinstance(x, dict) else getattr(x, "verdict", "error")

    total = len(outcomes)
    errors = [o for o in outcomes if _verdict_of(o) == "error"]
    non_error = [o for o in outcomes if _verdict_of(o) != "error"]
    vetoes = [o for o in non_error if _verdict_of(o) == "reject"]

    n = len(non_error)
    v_cnt = len(vetoes)
    v_rate = (v_cnt / n) if n > 0 else 0.0
    is_sys = detect_systemic_issue(vetoes, systemic_detector=systemic_detector)

    reasons: List[str] = []
    if n == 0:
        return SampleVerdict(
            sampled_count=total,
            non_error_count=0,
            veto_count=0,
            error_count=len(errors),
            veto_rate=0.0,
            is_systemic=False,
            passed=True,
            action="pass",
            reasons=["no_non_error_samples"],
        )

    if n < small_sample_cutoff:
        if v_cnt > small_sample_max_vetoes:
            reasons.append(f"small_sample_vetoes_exceeded:{v_cnt}>{small_sample_max_vetoes} (n={n}<{small_sample_cutoff})")
            passed = False
            action = "full_rereview"
        elif is_sys:
            reasons.append(f"small_sample_systemic_issue_detected (vetoes={v_cnt}, n={n})")
            passed = False
            action = "full_rereview"
        elif v_cnt == 1:
            reasons.append(f"small_sample_single_isolated_veto (1/{n}) -> rewrite_single_item")
            passed = True
            action = "rewrite_single_item"
        else:
            passed = True
            action = "pass"
    else:
        if v_rate > large_sample_max_veto_rate:
            reasons.append(f"large_sample_veto_rate_exceeded:{v_rate:.4f}>{large_sample_max_veto_rate:.4f} ({v_cnt}/{n})")
            passed = False
            action = "full_rereview"
        else:
            passed = True
            action = "pass" if v_cnt == 0 else "rewrite_single_item"

    return SampleVerdict(
        sampled_count=total,
        non_error_count=n,
        veto_count=v_cnt,
        error_count=len(errors),
        veto_rate=round(v_rate, 4),
        is_systemic=is_sys,
        passed=passed,
        action=action,
        reasons=reasons,
    )


def select_stage_audit_sample(
    approved_items: Sequence[T],
    risk_level: RiskLevel,
    cfg: Optional[Dict[str, Any]] = None,
    seed: int = 20261226,
    *,
    in_batch_sampling_used: bool = False,
) -> List[T]:
    """
    §9.8 / V8 §8.1 Stage-end self-audit sampler:
      - High-risk content with <20 approved items that ALREADY completed 100% 3-perspective
        initial review (`in_batch_sampling_used=False`): sample 20% (min 3 items, <= len)
        to avoid doubling top-model quota on small batches.
      - High-risk <20 only re-audits 100% if in-batch 30% sampling had been enabled.
      - Otherwise: random 10%, clamped to [5, 50] (and <= len(approved_items)).
    """
    n = len(approved_items)
    if n == 0:
        return []
    th = _default_cfg(cfg).get("thresholds", {})
    high_cutoff = int(th.get("stage_audit_high_risk_full_cutoff", 20))
    if risk_level == "high" and n < high_cutoff:
        if in_batch_sampling_used:
            return list(approved_items)
        small_rate = float(th.get("stage_audit_small_high_risk_rate", 0.20))
        small_min = int(th.get("stage_audit_small_high_risk_min_samples", 3))
        sample_n = min(n, max(small_min, math.ceil(n * small_rate)))
        rng = random.Random(seed)
        return rng.sample(list(approved_items), sample_n)
    rate = float(th.get("stage_audit_sample_rate", 0.10))
    min_s = int(th.get("stage_audit_min_samples", 5))
    max_s = int(th.get("stage_audit_max_samples", 50))
    sample_n = min(n, max(min_s, min(max_s, math.ceil(n * rate))))
    rng = random.Random(seed)
    return rng.sample(list(approved_items), sample_n)


# ---------------------------------------------------------------------------
# ContentHash Review Cache (§9.10)
# ---------------------------------------------------------------------------


class ReviewCache:
    """Persistent contentHash -> review verdict cache (skips unchanged approved/rejected items)."""

    def __init__(self, path: Path = DEFAULT_CACHE_PATH) -> None:
        self.path = Path(path)
        self._data: Dict[str, Any] = {"version": 2, "entries": {}}
        self._dirty: bool = False
        self.load()

    def load(self) -> None:
        if self.path.exists():
            try:
                loaded = load_json(self.path)
                if isinstance(loaded, dict) and isinstance(loaded.get("entries"), dict):
                    self._data = loaded
            except Exception:
                self._data = {"version": 2, "entries": {}}
        self._dirty = False

    def save(self) -> None:
        if not self._dirty:
            return
        self._data["updatedAt"] = datetime.now(timezone.utc).isoformat()
        dump_json(self.path, self._data)
        self._dirty = False

    def get(self, content_hash: str) -> Optional[Dict[str, Any]]:
        entry = self._data["entries"].get(content_hash)
        if not isinstance(entry, dict):
            return None
        if entry.get("verdict") not in ("pass", "reject"):
            return None
        return entry

    def put(
        self,
        content_hash: str,
        *,
        item_id: str,
        risk_level: RiskLevel,
        verdict: Verdict,
        rounds_used: int = 1,
        source_batch: str = "",
        perspectives: Optional[Dict[str, Any]] = None,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> None:
        # Never cache tool errors (§9.6)
        if verdict == "error":
            return
        next_record = {
            "contentHash": content_hash,
            "itemId": item_id,
            "riskLevel": risk_level,
            "verdict": verdict,
            "passed": verdict == "pass",
            "roundsUsed": rounds_used,
            "sourceBatch": source_batch,
            "perspectives": perspectives or {},
            "metadata": metadata or {},
        }
        prev = self._data["entries"].get(content_hash)
        if isinstance(prev, dict):
            prev_comparable = {k: v for k, v in prev.items() if k != "cachedAt"}
            if prev_comparable == next_record:
                return
        self._data["entries"][content_hash] = {
            **next_record,
            "cachedAt": datetime.now(timezone.utc).isoformat(),
        }
        self._dirty = True

    def __len__(self) -> int:
        return len(self._data["entries"])

    @property
    def entries(self) -> Dict[str, Dict[str, Any]]:
        return self._data["entries"]


# ---------------------------------------------------------------------------
# Pre-Run Call Budget Estimator (§9.11)
# ---------------------------------------------------------------------------


def estimate_call_budget(
    items: Sequence[ReviewItem],
    cache: Optional[ReviewCache] = None,
    *,
    include_simulation: bool = False,
    include_audit: bool = False,
    include_simulation_in_audit: bool = False,
    expected_rewrite_rate: float = 0.0,
    cfg: Optional[Dict[str, Any]] = None,
) -> BudgetEstimate:
    """
    §9.11 Pre-run call budget:
      estimated_calls = Σ ceil(uncached_count_group / batch_size_group) * calls_per_batch_group
    """
    c = _default_cfg(cfg)
    cache_hits = 0
    groups: Dict[Tuple[RiskLevel, bool], List[ReviewItem]] = defaultdict(list)

    for it in items:
        h = compute_content_hash(it.content, it.risk_level, it.rubric_version)
        if cache is not None and cache.get(h) is not None:
            cache_hits += 1
        else:
            groups[(it.risk_level, it.is_long_text)].append(it)

    by_risk: Dict[str, Dict[str, Any]] = {}
    review_calls = 0
    sim_calls = 0
    rewrite_calls = 0
    audit_calls = 0

    for (risk, is_long), grp in sorted(groups.items()):
        n = len(grp)
        bs = get_batch_size(is_long, c)
        perspectives = get_perspectives_for_risk(risk, c)
        batches = math.ceil(n / bs)
        r_calls = batches * len(perspectives)
        s_calls = batches if (include_simulation and risk in ("medium", "high")) else 0

        # Expected selective re-review + author rewrite calls (1 perspective + 1 author per failing batch)
        rw_items = math.ceil(n * expected_rewrite_rate) if expected_rewrite_rate > 0 else 0
        rw_batches = math.ceil(rw_items / bs) if rw_items > 0 else 0
        rw_calls = rw_items + rw_batches if rw_items > 0 else 0

        aud_calls = 0
        if include_audit and n > 0:
            sample_n = len(select_stage_audit_sample(grp, risk, c, in_batch_sampling_used=False))
            aud_batches = math.ceil(sample_n / bs)
            aud_calls = aud_batches * (len(perspectives) + (1 if include_simulation_in_audit and risk == "high" else 0))

        key = f"{risk}:{'long' if is_long else 'short'}"
        by_risk[key] = {
            "count": n,
            "batchSize": bs,
            "batches": batches,
            "perspectives": perspectives,
            "model": get_model_for_risk(risk, c),
            "reviewCalls": r_calls,
            "simulationCalls": s_calls,
            "rewriteCalls": rw_calls,
            "auditCalls": aud_calls,
        }
        review_calls += r_calls
        sim_calls += s_calls
        rewrite_calls += rw_calls
        audit_calls += aud_calls

    return BudgetEstimate(
        total_items=len(items),
        cache_hits=cache_hits,
        uncached_items=len(items) - cache_hits,
        by_risk=by_risk,
        estimated_review_calls=review_calls,
        estimated_simulation_calls=sim_calls,
        estimated_rewrite_calls=rewrite_calls,
        estimated_audit_calls=audit_calls,
        total_estimated_calls=review_calls + sim_calls + rewrite_calls + audit_calls,
    )


# ---------------------------------------------------------------------------
# Unified Quality Pipeline Orchestrator (§9.1 - §9.11)
# ---------------------------------------------------------------------------


async def _maybe_await(res: Any) -> Any:
    if inspect.isawaitable(res):
        return await res
    return res


def _safe_filename(item_id: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "_", item_id).strip("_") or "item"


class QualityPipeline:
    """
    Unified §9 v2 review pipeline.

    Callers supply thin adapters:
      - objective_checker(item) -> ObjectiveResult
      - reviewer_caller(batch_items, perspective, model, is_audit) -> dict/str JSON
      - simulator_caller(batch_items, model, is_audit) -> dict/str JSON (optional)
      - rewriter(item, feedback_lines, round_idx) -> new_content (optional)
      - simulation_evaluator(item, sim_entry) -> (passed: bool, issues: list[str]) (optional)
    """

    def __init__(
        self,
        *,
        batch_name: str,
        reviewer_caller: Callable[..., Any],
        objective_checker: Optional[Callable[[ReviewItem], Any]] = None,
        simulator_caller: Optional[Callable[..., Any]] = None,
        simulation_evaluator: Optional[Callable[[ReviewItem, Dict[str, Any]], Tuple[bool, List[str]]]] = None,
        rewriter: Optional[Callable[[ReviewItem, List[str], int], Any]] = None,
        systemic_detector: Optional[Callable[[Sequence[Any]], bool]] = None,
        cache: Optional[ReviewCache] = None,
        review_output_dir: Optional[Path] = None,
        cfg: Optional[Dict[str, Any]] = None,
        seed: int = 20261226,
    ) -> None:
        self.batch_name = batch_name
        self.reviewer_caller = reviewer_caller
        self.objective_checker = objective_checker
        self.simulator_caller = simulator_caller
        self.simulation_evaluator = simulation_evaluator
        self.rewriter = rewriter
        self.systemic_detector = systemic_detector
        self.cfg = _default_cfg(cfg)
        self.cache = cache
        self.review_output_dir = review_output_dir
        self.seed = seed

        th = self.cfg.get("thresholds", {})
        self.max_rewrite_rounds = int(th.get("max_rewrite_rounds", 2))
        self.max_error_retries = int(th.get("max_error_retries", 1))
        self.error_rate_halt_max = float(th.get("error_rate_halt_max", 0.20))
        self.warmup_count = int(th.get("in_batch_warmup_count", 30))
        self.sampling_trigger_pass_rate = float(th.get("in_batch_sampling_trigger_pass_rate", 0.90))
        self.sampling_rate = float(th.get("in_batch_sampling_rate", 0.30))
        self.small_sample_cutoff = int(th.get("small_sample_cutoff", 50))
        self.small_sample_max_vetoes = int(th.get("small_sample_max_vetoes", 1))
        self.large_sample_max_veto_rate = float(th.get("stage_audit_max_veto_rate", 0.05))
        self.spec_update_min_first_pass = float(th.get("spec_update_first_pass_rate_min", 0.70))

        # Runtime accounting
        self.actual_calls: Dict[str, int] = defaultdict(int)
        self.calls_by_model: Dict[str, int] = defaultdict(int)
        self.estimated_tokens = 0
        self.error_reasons: List[str] = []
        self.halted_high_error_rate = False

    def _record_call(self, stage: str, model: str, req_obj: Any, resp_obj: Any) -> int:
        self.actual_calls[stage] += 1
        self.calls_by_model[model] += 1
        tok = _estimate_tokens(req_obj) + _estimate_tokens(resp_obj)
        self.estimated_tokens += tok
        return tok

    async def _call_review_batch_with_retry(
        self,
        batch_items: List[ReviewItem],
        perspective: str,
        model: str,
        *,
        stage: str = "review",
        is_audit: bool = False,
        retries_left: Optional[int] = None,
    ) -> Dict[str, PerspectiveOutcome]:
        """
        Invoke reviewer for a batch; detect §9.6 tool errors and auto-retry once with smaller splits.
        """
        if retries_left is None:
            retries_left = self.max_error_retries
        expected_ids = [it.item_id for it in batch_items]

        try:
            raw = await _maybe_await(self.reviewer_caller(batch_items, perspective, model, is_audit))
            tok = self._record_call(stage, model, [it.item_id for it in batch_items], raw)
        except Exception as exc:
            raw = exc
            tok = self._record_call(stage, model, [it.item_id for it in batch_items], str(exc))

        is_err, err_reasons = detect_tool_error(raw, expected_ids, mode="review")
        if not is_err:
            parsed = json.loads(raw) if isinstance(raw, str) else raw
            per_item_tok = max(1, tok // max(1, len(batch_items)))
            out: Dict[str, PerspectiveOutcome] = {}
            for e in parsed["items"]:
                eid = e["id"]
                out[eid] = PerspectiveOutcome(
                    perspective=perspective,
                    verdict=e["verdict"],
                    reasons=[str(r) for r in (e.get("reasons") or [])],
                    fix=str(e.get("fix") or ""),
                    model=model,
                    tokens=per_item_tok,
                    raw=e,
                )
            return out

        # Tool error occurred -> retry once by splitting batch smaller (§9.6)
        if retries_left > 0:
            if len(batch_items) > 1:
                mid = len(batch_items) // 2
                left = await self._call_review_batch_with_retry(
                    batch_items[:mid],
                    perspective,
                    model,
                    stage=f"{stage}_retry",
                    is_audit=is_audit,
                    retries_left=retries_left - 1,
                )
                right = await self._call_review_batch_with_retry(
                    batch_items[mid:],
                    perspective,
                    model,
                    stage=f"{stage}_retry",
                    is_audit=is_audit,
                    retries_left=retries_left - 1,
                )
                left.update(right)
                return left
            return await self._call_review_batch_with_retry(
                batch_items,
                perspective,
                model,
                stage=f"{stage}_retry",
                is_audit=is_audit,
                retries_left=retries_left - 1,
            )

        # Exhausted retry -> mark as `error` (NEVER `reject`)
        detail = "; ".join(err_reasons)
        self.error_reasons.append(f"{perspective}:{detail}")
        return {
            it.item_id: PerspectiveOutcome(
                perspective=perspective,
                verdict="error",
                reasons=[],
                fix="",
                model=model,
                tokens=0,
                error_detail=detail,
            )
            for it in batch_items
        }

    async def _call_sim_batch_with_retry(
        self,
        batch_items: List[ReviewItem],
        model: str,
        *,
        stage: str = "simulation",
        is_audit: bool = False,
        retries_left: Optional[int] = None,
    ) -> Dict[str, PerspectiveOutcome]:
        if self.simulator_caller is None:
            return {}
        if retries_left is None:
            retries_left = self.max_error_retries
        expected_ids = [it.item_id for it in batch_items]

        try:
            raw = await _maybe_await(self.simulator_caller(batch_items, model, is_audit))
            tok = self._record_call(stage, model, expected_ids, raw)
        except Exception as exc:
            raw = exc
            tok = self._record_call(stage, model, expected_ids, str(exc))

        is_err, err_reasons = detect_tool_error(raw, expected_ids, mode="simulation")
        if not is_err:
            parsed = json.loads(raw) if isinstance(raw, str) else raw
            entries = parsed.get("items") or []
            by_id = {e["id"]: e for e in entries}
            per_item_tok = max(1, tok // max(1, len(batch_items)))
            out: Dict[str, PerspectiveOutcome] = {}
            for it in batch_items:
                entry = by_id[it.item_id]
                if self.simulation_evaluator is not None:
                    sim_ok, issues = self.simulation_evaluator(it, entry)
                else:
                    sim_ok = bool(entry.get("passed", True))
                    issues = [str(x) for x in (entry.get("issues") or [])]
                out[it.item_id] = PerspectiveOutcome(
                    perspective="simulation",
                    verdict="pass" if sim_ok else "reject",
                    reasons=issues,
                    fix="; ".join(issues[:3]),
                    model=model,
                    tokens=per_item_tok,
                    raw=entry,
                )
            return out

        if retries_left > 0:
            if len(batch_items) > 1:
                mid = len(batch_items) // 2
                left = await self._call_sim_batch_with_retry(
                    batch_items[:mid],
                    model,
                    stage=f"{stage}_retry",
                    is_audit=is_audit,
                    retries_left=retries_left - 1,
                )
                right = await self._call_sim_batch_with_retry(
                    batch_items[mid:],
                    model,
                    stage=f"{stage}_retry",
                    is_audit=is_audit,
                    retries_left=retries_left - 1,
                )
                left.update(right)
                return left
            return await self._call_sim_batch_with_retry(
                batch_items,
                model,
                stage=f"{stage}_retry",
                is_audit=is_audit,
                retries_left=retries_left - 1,
            )

        detail = "; ".join(err_reasons)
        self.error_reasons.append(f"simulation:{detail}")
        return {
            it.item_id: PerspectiveOutcome(
                perspective="simulation",
                verdict="error",
                reasons=[],
                fix="",
                model=model,
                tokens=0,
                error_detail=detail,
            )
            for it in batch_items
        }

    async def _run_objective(self, item: ReviewItem) -> ObjectiveResult:
        if self.objective_checker is None:
            return ObjectiveResult(passed=True)
        res = await _maybe_await(self.objective_checker(item))
        if isinstance(res, ObjectiveResult):
            return res
        if isinstance(res, tuple):
            return ObjectiveResult(passed=bool(res[0]), errors=list(res[1]), details=res[2] if len(res) > 2 else {})
        return ObjectiveResult(passed=bool(res))

    async def _evaluate_batch_perspectives(
        self,
        batch_items: List[ReviewItem],
        perspectives: Sequence[str],
        model: str,
        *,
        include_simulation: bool,
        stage: str = "review",
        is_audit: bool = False,
    ) -> Dict[str, Dict[str, PerspectiveOutcome]]:
        """Evaluate all requested perspectives (+ optional simulation) for a batch."""
        per_item: Dict[str, Dict[str, PerspectiveOutcome]] = {it.item_id: {} for it in batch_items}
        sim_model = get_model_for_risk("simulation", self.cfg)

        tasks: List[Tuple[str, Awaitable[Dict[str, PerspectiveOutcome]]]] = []
        for p in perspectives:
            tasks.append(
                (
                    p,
                    self._call_review_batch_with_retry(
                        batch_items, p, model, stage=stage, is_audit=is_audit
                    ),
                )
            )
        if include_simulation and self.simulator_caller is not None:
            tasks.append(
                (
                    "simulation",
                    self._call_sim_batch_with_retry(
                        batch_items, sim_model, stage="audit_sim" if is_audit else "simulation", is_audit=is_audit
                    ),
                )
            )

        results = await asyncio.gather(*(t[1] for t in tasks))
        for (p_name, _), res_map in zip(tasks, results):
            for iid, outcome in res_map.items():
                per_item[iid][p_name] = outcome
        return per_item

    def _combine_perspectives(
        self,
        perspective_outcomes: Dict[str, PerspectiveOutcome],
    ) -> Tuple[Verdict, Set[str], Set[str], List[str], List[str]]:
        passed_set: Set[str] = set()
        rejected_set: Set[str] = set()
        error_details: List[str] = []
        reject_reasons: List[str] = []

        for p_name, out in perspective_outcomes.items():
            if out.verdict == "pass":
                passed_set.add(p_name)
            elif out.verdict == "reject":
                rejected_set.add(p_name)
                if out.reasons:
                    for r in out.reasons:
                        reject_reasons.append(f"[{p_name}] {r}")
                else:
                    reject_reasons.append(f"[{p_name}] rejected")
            else:
                error_details.append(f"[{p_name}] {out.error_detail or 'tool_error'}")

        if rejected_set:
            return "reject", passed_set, rejected_set, reject_reasons, error_details
        if error_details:
            return "error", passed_set, rejected_set, reject_reasons, error_details
        return "pass", passed_set, rejected_set, reject_reasons, error_details

    async def run(
        self,
        items: Sequence[ReviewItem],
        *,
        include_simulation: bool = False,
        run_stage_audit: bool = False,
        include_simulation_in_audit: bool = False,
        expected_rewrite_rate: float = 0.0,
        save_records: bool = True,
    ) -> Tuple[List[ItemOutcome], PipelineReport]:
        """Run the full §9 v2 pipeline end-to-end and return (outcomes, report)."""
        # 0. Pre-run budget (§9.11)
        budget = estimate_call_budget(
            items,
            cache=self.cache,
            include_simulation=include_simulation,
            include_audit=run_stage_audit,
            include_simulation_in_audit=include_simulation_in_audit,
            expected_rewrite_rate=expected_rewrite_rate,
            cfg=self.cfg,
        )

        rng = random.Random(self.seed)
        outcomes_by_id: Dict[str, ItemOutcome] = {}
        item_hashes: Dict[str, str] = {}
        item_rounds: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        passed_perspectives_by_id: Dict[str, Set[str]] = defaultdict(set)
        failed_perspectives_by_id: Dict[str, Set[str]] = defaultdict(set)
        needs_all_perspectives_after_obj_fix: Set[str] = set()
        objective_rejected_r0 = 0

        # 1. Cache lookup (§9.10)
        uncached: List[ReviewItem] = []
        for it in items:
            h = compute_content_hash(it.content, it.risk_level, it.rubric_version)
            item_hashes[it.item_id] = h
            cached = self.cache.get(h) if self.cache is not None else None
            if cached is not None:
                v: Verdict = "pass" if cached.get("verdict") == "pass" else "reject"
                outcomes_by_id[it.item_id] = ItemOutcome(
                    item_id=it.item_id,
                    content_hash=h,
                    risk_level=it.risk_level,
                    category=it.category,
                    verdict=v,
                    passed=(v == "pass"),
                    rounds_used=int(cached.get("roundsUsed", 0)),
                    first_pass=(v == "pass"),
                    cache_hit=True,
                    review_mode="cache",
                    objective_passed=True,
                    final_content=it.content,
                )
            else:
                uncached.append(it)

        # 2. ① Objective Check First (100% of uncached items, 0 model calls)
        obj_passed_items: List[ReviewItem] = []
        rewrite_queue: List[Tuple[ReviewItem, List[str]]] = []

        for it in uncached:
            obj_res = await self._run_objective(it)
            if not obj_res.passed:
                objective_rejected_r0 += 1
                item_rounds[it.item_id].append(
                    asdict(
                        RoundRecord(
                            round_index=0,
                            objective_passed=False,
                            objective_errors=list(obj_res.errors),
                        )
                    )
                )
                needs_all_perspectives_after_obj_fix.add(it.item_id)
                if self.rewriter is not None:
                    rewrite_queue.append((it, [f"[objective] {e}" for e in obj_res.errors]))
                else:
                    outcomes_by_id[it.item_id] = ItemOutcome(
                        item_id=it.item_id,
                        content_hash=item_hashes[it.item_id],
                        risk_level=it.risk_level,
                        category=it.category,
                        verdict="reject",
                        passed=False,
                        rounds_used=0,
                        first_pass=False,
                        cache_hit=False,
                        review_mode="objective_only",
                        objective_passed=False,
                        objective_errors=list(obj_res.errors),
                        rounds=list(item_rounds[it.item_id]),
                        final_content=it.content,
                        rejected_reasons=[f"[objective] {e}" for e in obj_res.errors],
                    )
            else:
                obj_passed_items.append(it)

        # 3. ② Graded Batched Review + ③ Simulation + §9.8 In-Batch Sampling Switch/Fallback
        sampling_stats: Dict[str, Any] = {}
        grouped: Dict[Tuple[str, RiskLevel, bool], List[ReviewItem]] = defaultdict(list)
        for it in obj_passed_items:
            grouped[(it.category, it.risk_level, it.is_long_text)].append(it)

        for (cat, risk, is_long), grp_items in grouped.items():
            if self.halted_high_error_rate:
                break

            bs = get_batch_size(is_long, self.cfg)
            perspectives = get_perspectives_for_risk(risk, self.cfg)
            model = get_model_for_risk(risk, self.cfg)
            sim_enabled = include_simulation and risk in ("medium", "high") and self.simulator_caller is not None

            mode = "full"  # switches to "sampling" after warmup >= 30 & pass_rate >= 90%
            warmup_non_error = 0
            warmup_passed = 0
            switched_to_sampling = False
            fallback_triggered = False
            sampled_outcomes: List[Dict[str, Any]] = []
            unsampled_items: List[ReviewItem] = []

            idx = 0
            while idx < len(grp_items) and not self.halted_high_error_rate:
                if mode == "full":
                    # During warmup, cap chunk so we check the 30-item threshold cleanly
                    if not switched_to_sampling and not fallback_triggered and warmup_non_error < self.warmup_count:
                        rem_warmup = self.warmup_count - warmup_non_error
                        take = min(bs, rem_warmup)
                    else:
                        take = bs
                    batch = grp_items[idx : idx + take]
                    idx += len(batch)
                    batch_review_mode = "full"
                else:
                    # Sampling mode: take a chunk, sample 30% for agent review, hold unsampled in case of fallback
                    window = grp_items[idx : idx + bs]
                    idx += len(window)
                    sampled_chunk: List[ReviewItem] = []
                    for it in window:
                        if rng.random() < self.sampling_rate:
                            sampled_chunk.append(it)
                        else:
                            unsampled_items.append(it)
                    # Guarantee at least 1 sampled item if window is non-empty and we have none yet
                    if window and not sampled_chunk and not sampled_outcomes:
                        picked = unsampled_items.pop(0)
                        sampled_chunk.append(picked)
                    if not sampled_chunk:
                        continue
                    batch = sampled_chunk
                    batch_review_mode = "sampled"

                res_map = await self._evaluate_batch_perspectives(
                    batch,
                    perspectives,
                    model,
                    include_simulation=sim_enabled,
                    stage="review",
                    is_audit=False,
                )

                batch_error_count = 0
                for it in batch:
                    p_outcomes = res_map[it.item_id]
                    verdict, p_set, r_set, rej_reasons, err_details = self._combine_perspectives(p_outcomes)
                    passed_perspectives_by_id[it.item_id].update(p_set)
                    failed_perspectives_by_id[it.item_id] = set(r_set)

                    p_dict = {k: asdict(v) for k, v in p_outcomes.items() if k != "simulation"}
                    sim_dict = asdict(p_outcomes["simulation"]) if "simulation" in p_outcomes else None
                    item_rounds[it.item_id].append(
                        asdict(
                            RoundRecord(
                                round_index=0,
                                objective_passed=True,
                                perspectives=p_dict,
                                simulation=sim_dict,
                            )
                        )
                    )

                    if verdict == "error":
                        batch_error_count += 1
                        outcomes_by_id[it.item_id] = ItemOutcome(
                            item_id=it.item_id,
                            content_hash=item_hashes[it.item_id],
                            risk_level=risk,
                            category=cat,
                            verdict="error",
                            passed=False,
                            rounds_used=0,
                            first_pass=False,
                            cache_hit=False,
                            review_mode=batch_review_mode,
                            objective_passed=True,
                            rounds=list(item_rounds[it.item_id]),
                            final_content=it.content,
                            error_details=err_details,
                        )
                    elif verdict == "pass":
                        outcomes_by_id[it.item_id] = ItemOutcome(
                            item_id=it.item_id,
                            content_hash=item_hashes[it.item_id],
                            risk_level=risk,
                            category=cat,
                            verdict="pass",
                            passed=True,
                            rounds_used=0,
                            first_pass=True,
                            cache_hit=False,
                            review_mode=batch_review_mode,
                            objective_passed=True,
                            rounds=list(item_rounds[it.item_id]),
                            final_content=it.content,
                        )
                    else:
                        if self.rewriter is not None:
                            rewrite_queue.append((it, rej_reasons))
                        else:
                            outcomes_by_id[it.item_id] = ItemOutcome(
                                item_id=it.item_id,
                                content_hash=item_hashes[it.item_id],
                                risk_level=risk,
                                category=cat,
                                verdict="reject",
                                passed=False,
                                rounds_used=0,
                                first_pass=False,
                                cache_hit=False,
                                review_mode=batch_review_mode,
                                objective_passed=True,
                                rounds=list(item_rounds[it.item_id]),
                                final_content=it.content,
                                rejected_reasons=rej_reasons,
                            )

                    if batch_review_mode == "full" and verdict != "error":
                        warmup_non_error += 1
                        if verdict == "pass":
                            warmup_passed += 1
                    elif batch_review_mode == "sampled":
                        sampled_outcomes.append(
                            {
                                "id": it.item_id,
                                "verdict": verdict,
                                "reasons": rej_reasons,
                                "systemic": bool(it.metadata.get("systemic")),
                            }
                        )

                # §9.6 Circuit breaker: >20% error in a batch -> halt pipeline
                if batch and (batch_error_count / len(batch)) > self.error_rate_halt_max:
                    self.halted_high_error_rate = True
                    break

                # §9.8 Switch from full -> 30% sampling after 30 non-error warmup items at >=90%
                if (
                    mode == "full"
                    and not switched_to_sampling
                    and not fallback_triggered
                    and warmup_non_error >= self.warmup_count
                ):
                    warmup_rate = warmup_passed / warmup_non_error
                    if warmup_rate >= self.sampling_trigger_pass_rate:
                        mode = "sampling"
                        switched_to_sampling = True

                # §9.8 Check sampling verdict for fallback to 100% full review
                if mode == "sampling" and sampled_outcomes:
                    sv = evaluate_sample_verdict(
                        sampled_outcomes,
                        systemic_detector=self.systemic_detector,
                        small_sample_cutoff=self.small_sample_cutoff,
                        small_sample_max_vetoes=self.small_sample_max_vetoes,
                        large_sample_max_veto_rate=self.large_sample_max_veto_rate,
                    )
                    if not sv.passed:
                        fallback_triggered = True
                        mode = "full"

            # Handle unsampled items: either pass via objective-only (no fallback) or back-fill full review (fallback!)
            if fallback_triggered and unsampled_items and not self.halted_high_error_rate:
                for back_batch in split_into_batches(unsampled_items, bs):
                    if self.halted_high_error_rate:
                        break
                    res_map = await self._evaluate_batch_perspectives(
                        back_batch,
                        perspectives,
                        model,
                        include_simulation=sim_enabled,
                        stage="review_fallback",
                        is_audit=False,
                    )
                    b_errs = 0
                    for it in back_batch:
                        p_outcomes = res_map[it.item_id]
                        verdict, p_set, r_set, rej_reasons, err_details = self._combine_perspectives(p_outcomes)
                        passed_perspectives_by_id[it.item_id].update(p_set)
                        failed_perspectives_by_id[it.item_id] = set(r_set)
                        p_dict = {k: asdict(v) for k, v in p_outcomes.items() if k != "simulation"}
                        sim_dict = asdict(p_outcomes["simulation"]) if "simulation" in p_outcomes else None
                        item_rounds[it.item_id].append(
                            asdict(
                                RoundRecord(
                                    round_index=0,
                                    objective_passed=True,
                                    perspectives=p_dict,
                                    simulation=sim_dict,
                                )
                            )
                        )
                        if verdict == "error":
                            b_errs += 1
                            outcomes_by_id[it.item_id] = ItemOutcome(
                                item_id=it.item_id,
                                content_hash=item_hashes[it.item_id],
                                risk_level=risk,
                                category=cat,
                                verdict="error",
                                passed=False,
                                rounds_used=0,
                                first_pass=False,
                                cache_hit=False,
                                review_mode="full",
                                objective_passed=True,
                                rounds=list(item_rounds[it.item_id]),
                                final_content=it.content,
                                error_details=err_details,
                            )
                        elif verdict == "pass":
                            outcomes_by_id[it.item_id] = ItemOutcome(
                                item_id=it.item_id,
                                content_hash=item_hashes[it.item_id],
                                risk_level=risk,
                                category=cat,
                                verdict="pass",
                                passed=True,
                                rounds_used=0,
                                first_pass=True,
                                cache_hit=False,
                                review_mode="full",
                                objective_passed=True,
                                rounds=list(item_rounds[it.item_id]),
                                final_content=it.content,
                            )
                        else:
                            if self.rewriter is not None:
                                rewrite_queue.append((it, rej_reasons))
                            else:
                                outcomes_by_id[it.item_id] = ItemOutcome(
                                    item_id=it.item_id,
                                    content_hash=item_hashes[it.item_id],
                                    risk_level=risk,
                                    category=cat,
                                    verdict="reject",
                                    passed=False,
                                    rounds_used=0,
                                    first_pass=False,
                                    cache_hit=False,
                                    review_mode="full",
                                    objective_passed=True,
                                    rounds=list(item_rounds[it.item_id]),
                                    final_content=it.content,
                                    rejected_reasons=rej_reasons,
                                )
                    if back_batch and (b_errs / len(back_batch)) > self.error_rate_halt_max:
                        self.halted_high_error_rate = True
                        break
            else:
                for it in unsampled_items:
                    outcomes_by_id[it.item_id] = ItemOutcome(
                        item_id=it.item_id,
                        content_hash=item_hashes[it.item_id],
                        risk_level=risk,
                        category=cat,
                        verdict="pass",
                        passed=True,
                        rounds_used=0,
                        first_pass=True,
                        cache_hit=False,
                        review_mode="sampled_out_objective_only",
                        objective_passed=True,
                        rounds=list(item_rounds[it.item_id]),
                        final_content=it.content,
                    )

            sampling_stats[f"{cat}:{risk}:{'long' if is_long else 'short'}"] = {
                "warmupEvaluated": warmup_non_error,
                "warmupPassRate": round(warmup_passed / warmup_non_error, 4) if warmup_non_error else None,
                "switchedToSampling": switched_to_sampling,
                "fallbackTriggered": fallback_triggered,
                "sampledReviewedCount": len(sampled_outcomes),
                "unsampledCount": 0 if fallback_triggered else len(unsampled_items),
            }

        # 4. §9.7 Rewrite Loop (MAX 2 rounds, objective check first, selective perspective re-review!)
        if self.rewriter is not None and rewrite_queue and not self.halted_high_error_rate:
            pending = list(rewrite_queue)
            author_model = get_model_for_risk("author", self.cfg)
            for rw_round in range(1, self.max_rewrite_rounds + 1):
                if not pending or self.halted_high_error_rate:
                    break
                next_pending: List[Tuple[ReviewItem, List[str]]] = []

                # Rewrite all pending items concurrently and immediately re-run ① Objective Check
                rewritten_contents = await asyncio.gather(
                    *(_maybe_await(self.rewriter(it, feedback, rw_round)) for it, feedback in pending)
                )
                obj_ok_rewrites: List[ReviewItem] = []
                for (it, feedback), new_content in zip(pending, rewritten_contents):
                    self._record_call("rewrite_author", author_model, feedback, new_content)
                    it.content = new_content
                    item_hashes[it.item_id] = compute_content_hash(it.content, it.risk_level, it.rubric_version)

                    obj_res = await self._run_objective(it)
                    if not obj_res.passed:
                        item_rounds[it.item_id].append(
                            asdict(
                                RoundRecord(
                                    round_index=rw_round,
                                    objective_passed=False,
                                    objective_errors=list(obj_res.errors),
                                )
                            )
                        )
                        errs = [f"[objective] {e}" for e in obj_res.errors]
                        if rw_round < self.max_rewrite_rounds:
                            next_pending.append((it, errs))
                        else:
                            outcomes_by_id[it.item_id] = ItemOutcome(
                                item_id=it.item_id,
                                content_hash=item_hashes[it.item_id],
                                risk_level=it.risk_level,
                                category=it.category,
                                verdict="reject",
                                passed=False,
                                rounds_used=rw_round,
                                first_pass=False,
                                cache_hit=False,
                                review_mode="full",
                                objective_passed=False,
                                objective_errors=list(obj_res.errors),
                                rounds=list(item_rounds[it.item_id]),
                                final_content=it.content,
                                rejected_reasons=errs,
                            )
                    else:
                        obj_ok_rewrites.append(it)

                # Selective perspective re-review: ONLY call perspectives that previously vetoed!
                # Group by (risk, is_long, tuple(sorted(perspectives_needed)), need_sim)
                sel_groups: Dict[Tuple[RiskLevel, bool, Tuple[str, ...], bool], List[ReviewItem]] = defaultdict(list)
                for it in obj_ok_rewrites:
                    all_persp = get_perspectives_for_risk(it.risk_level, self.cfg)
                    sim_ok_for_tier = (
                        include_simulation
                        and it.risk_level in ("medium", "high")
                        and self.simulator_caller is not None
                    )
                    if it.item_id in needs_all_perspectives_after_obj_fix:
                        need_p = tuple(all_persp)
                        need_sim = sim_ok_for_tier
                        needs_all_perspectives_after_obj_fix.discard(it.item_id)
                    else:
                        failed_set = failed_perspectives_by_id.get(it.item_id, set())
                        need_p = tuple(p for p in all_persp if p in failed_set)
                        need_sim = "simulation" in failed_set and sim_ok_for_tier
                        if not need_p and not need_sim:
                            need_p = tuple(p for p in all_persp if p not in passed_perspectives_by_id[it.item_id])
                    sel_groups[(it.risk_level, it.is_long_text, need_p, need_sim)].append(it)

                for (risk, is_long, need_p, need_sim), s_items in sel_groups.items():
                    bs = get_batch_size(is_long, self.cfg)
                    model = get_model_for_risk(risk, self.cfg)
                    for batch in split_into_batches(s_items, bs):
                        res_map = await self._evaluate_batch_perspectives(
                            batch,
                            list(need_p),
                            model,
                            include_simulation=need_sim,
                            stage="rewrite_review",
                            is_audit=False,
                        )
                        for it in batch:
                            p_outcomes = res_map[it.item_id]
                            verdict, p_set, r_set, rej_reasons, err_details = self._combine_perspectives(p_outcomes)
                            passed_perspectives_by_id[it.item_id].update(p_set)
                            failed_perspectives_by_id[it.item_id] = set(r_set)

                            p_dict = {k: asdict(v) for k, v in p_outcomes.items() if k != "simulation"}
                            sim_dict = asdict(p_outcomes["simulation"]) if "simulation" in p_outcomes else None
                            item_rounds[it.item_id].append(
                                asdict(
                                    RoundRecord(
                                        round_index=rw_round,
                                        objective_passed=True,
                                        perspectives=p_dict,
                                        simulation=sim_dict,
                                    )
                                )
                            )

                            if verdict == "pass":
                                outcomes_by_id[it.item_id] = ItemOutcome(
                                    item_id=it.item_id,
                                    content_hash=item_hashes[it.item_id],
                                    risk_level=risk,
                                    category=it.category,
                                    verdict="pass",
                                    passed=True,
                                    rounds_used=rw_round,
                                    first_pass=False,
                                    cache_hit=False,
                                    review_mode="full",
                                    objective_passed=True,
                                    rounds=list(item_rounds[it.item_id]),
                                    final_content=it.content,
                                )
                            elif verdict == "error":
                                outcomes_by_id[it.item_id] = ItemOutcome(
                                    item_id=it.item_id,
                                    content_hash=item_hashes[it.item_id],
                                    risk_level=risk,
                                    category=it.category,
                                    verdict="error",
                                    passed=False,
                                    rounds_used=rw_round,
                                    first_pass=False,
                                    cache_hit=False,
                                    review_mode="full",
                                    objective_passed=True,
                                    rounds=list(item_rounds[it.item_id]),
                                    final_content=it.content,
                                    error_details=err_details,
                                )
                            else:
                                if rw_round < self.max_rewrite_rounds:
                                    next_pending.append((it, rej_reasons))
                                else:
                                    outcomes_by_id[it.item_id] = ItemOutcome(
                                        item_id=it.item_id,
                                        content_hash=item_hashes[it.item_id],
                                        risk_level=risk,
                                        category=it.category,
                                        verdict="reject",
                                        passed=False,
                                        rounds_used=rw_round,
                                        first_pass=False,
                                        cache_hit=False,
                                        review_mode="full",
                                        objective_passed=True,
                                        rounds=list(item_rounds[it.item_id]),
                                        final_content=it.content,
                                        rejected_reasons=rej_reasons,
                                    )
                pending = next_pending

        # Fill any unreached items (e.g., after high-error halt)
        ordered_outcomes: List[ItemOutcome] = []
        for it in items:
            if it.item_id in outcomes_by_id:
                ordered_outcomes.append(outcomes_by_id[it.item_id])
            else:
                ordered_outcomes.append(
                    ItemOutcome(
                        item_id=it.item_id,
                        content_hash=item_hashes[it.item_id],
                        risk_level=it.risk_level,
                        category=it.category,
                        verdict="error",
                        passed=False,
                        rounds_used=0,
                        first_pass=False,
                        cache_hit=False,
                        review_mode="halted",
                        objective_passed=False,
                        error_details=["pipeline_halted_high_error_rate"],
                        final_content=it.content,
                    )
                )

        # 5. ④ Stage-End Self-Audit (§9.8)
        audit_verdict_dict: Optional[Dict[str, Any]] = None
        if run_stage_audit and not self.halted_high_error_rate:
            item_lookup = {it.item_id: it for it in items}
            approved_non_cached = [
                item_lookup[o.item_id] for o in ordered_outcomes if o.verdict == "pass" and not o.cache_hit
            ]
            if approved_non_cached:
                by_tier: Dict[Tuple[RiskLevel, bool], List[ReviewItem]] = defaultdict(list)
                for it in approved_non_cached:
                    by_tier[(it.risk_level, it.is_long_text)].append(it)
                audit_outcomes_all: List[Dict[str, Any]] = []
                for (risk, is_long), tier_items in by_tier.items():
                    tier_suffix = f":{risk}:{'long' if is_long else 'short'}"
                    tier_sampled = any(
                        bool(st.get("switchedToSampling"))
                        for k, st in sampling_stats.items()
                        if k.endswith(tier_suffix)
                    )
                    sampled = select_stage_audit_sample(
                        tier_items,
                        risk,
                        self.cfg,
                        seed=self.seed,
                        in_batch_sampling_used=tier_sampled,
                    )
                    bs = get_batch_size(is_long, self.cfg)
                    persp = get_perspectives_for_risk(risk, self.cfg)
                    model = get_model_for_risk(risk, self.cfg)
                    sim_on = include_simulation_in_audit and risk == "high" and self.simulator_caller is not None
                    for batch in split_into_batches(sampled, bs):
                        res_map = await self._evaluate_batch_perspectives(
                            batch,
                            persp,
                            model,
                            include_simulation=sim_on,
                            stage="audit",
                            is_audit=True,
                        )
                        for it in batch:
                            v, _, _, rej_r, err_d = self._combine_perspectives(res_map[it.item_id])
                            audit_outcomes_all.append(
                                {
                                    "id": it.item_id,
                                    "verdict": v,
                                    "reasons": rej_r,
                                    "errors": err_d,
                                    "systemic": bool(it.metadata.get("systemic")),
                                }
                            )
                sv = evaluate_sample_verdict(
                    audit_outcomes_all,
                    systemic_detector=self.systemic_detector,
                    small_sample_cutoff=self.small_sample_cutoff,
                    small_sample_max_vetoes=self.small_sample_max_vetoes,
                    large_sample_max_veto_rate=self.large_sample_max_veto_rate,
                )
                audit_verdict_dict = asdict(sv)

        # 6. Update Cache & Persist Consolidated Per-Item Review Records (§9.10)
        if self.cache is not None:
            for o in ordered_outcomes:
                if not o.cache_hit and o.verdict in ("pass", "reject"):
                    self.cache.put(
                        o.content_hash,
                        item_id=o.item_id,
                        risk_level=o.risk_level,
                        verdict=o.verdict,
                        rounds_used=o.rounds_used,
                        source_batch=self.batch_name,
                    )
            self.cache.save()

        # 7. Compute §9.11 Report (excluding `error` from pass rates!)
        first_pass_by_risk: Dict[str, Optional[float]] = {}
        non_error_total = 0
        first_pass_total = 0
        rejection_counter: Counter = Counter()

        for risk_lvl in ("low", "medium", "high"):
            tier_outcomes = [o for o in ordered_outcomes if o.risk_level == risk_lvl and o.verdict != "error"]
            if tier_outcomes:
                fp = sum(1 for o in tier_outcomes if o.first_pass)
                first_pass_by_risk[risk_lvl] = round(fp / len(tier_outcomes), 4)
                non_error_total += len(tier_outcomes)
                first_pass_total += fp
            else:
                first_pass_by_risk[risk_lvl] = None

        for o in ordered_outcomes:
            for r in o.rejected_reasons:
                rejection_counter[_extract_reason_tag(r)] += 1
            for rnd in o.rounds:
                for p_val in (rnd.get("perspectives") or {}).values():
                    if p_val.get("verdict") == "reject":
                        for r in p_val.get("reasons") or []:
                            rejection_counter[_extract_reason_tag(r)] += 1
                sim_val = rnd.get("simulation")
                if sim_val and sim_val.get("verdict") == "reject":
                    for r in sim_val.get("reasons") or []:
                        rejection_counter[_extract_reason_tag(r)] += 1

        overall_fp = round(first_pass_total / non_error_total, 4) if non_error_total > 0 else None
        passed_cnt = sum(1 for o in ordered_outcomes if o.verdict == "pass")
        rejected_cnt = sum(1 for o in ordered_outcomes if o.verdict == "reject")
        error_cnt = sum(1 for o in ordered_outcomes if o.verdict == "error")
        attempted_uncached = max(1, len(uncached))
        err_rate = round(error_cnt / attempted_uncached, 4) if uncached else 0.0

        report = PipelineReport(
            batch_name=self.batch_name,
            budget=asdict(budget),
            total_items=len(ordered_outcomes),
            passed_count=passed_cnt,
            rejected_count=rejected_cnt,
            error_count=error_cnt,
            cache_hits=budget.cache_hits,
            objective_rejected_first_round=objective_rejected_r0,
            actual_calls=dict(self.actual_calls),
            calls_by_model=dict(self.calls_by_model),
            estimated_tokens=self.estimated_tokens,
            first_pass_rate_by_risk=first_pass_by_risk,
            overall_first_pass_rate=overall_fp,
            spec_card_update_required=(overall_fp is not None and overall_fp < self.spec_update_min_first_pass),
            error_rate=err_rate,
            error_reasons=list(self.error_reasons),
            halted_high_error_rate=self.halted_high_error_rate,
            sampling_stats=sampling_stats,
            audit_verdict=audit_verdict_dict,
            top_rejection_reasons=[
                {"reason": reason, "count": cnt} for reason, cnt in rejection_counter.most_common(5)
            ],
        )

        if save_records and self.review_output_dir is not None:
            out_dir = Path(self.review_output_dir) / self.batch_name
            out_dir.mkdir(parents=True, exist_ok=True)
            for o in ordered_outcomes:
                dump_json(
                    out_dir / f"{_safe_filename(o.item_id)}.json",
                    {
                        "itemId": o.item_id,
                        "contentHash": o.content_hash,
                        "riskLevel": o.risk_level,
                        "category": o.category,
                        "verdict": o.verdict,
                        "passed": o.passed,
                        "roundsUsed": o.rounds_used,
                        "firstPass": o.first_pass,
                        "cacheHit": o.cache_hit,
                        "reviewMode": o.review_mode,
                        "objectivePassed": o.objective_passed,
                        "objectiveErrors": o.objective_errors,
                        "errorDetails": o.error_details,
                        "rounds": o.rounds,
                    },
                )
            dump_json(out_dir / "pipeline_report.json", asdict(report))

        return ordered_outcomes, report
